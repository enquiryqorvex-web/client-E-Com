"use server";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { updateTag } from "next/cache";
import { getPool } from "@/lib/db";
import { PRODUCTS_TAG } from "@/lib/catalog";
import { getOrderByNo, getSession, razorpayKeys, releaseStalePending, restock, type OrderItem } from "@/lib/orders";
import { shippingFor } from "@/lib/store";

export type CheckoutInput = {
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  method: "cod" | "online";
  items: { id: string; size: string; qty: number }[];
};

export type PlaceResult =
  | { ok: false; error: string; needsLogin?: boolean }
  | { ok: true; orderNo: string; mode: "cod" }
  | { ok: true; orderNo: string; mode: "demo"; amount: number }
  | { ok: true; orderNo: string; mode: "razorpay"; amount: number; keyId: string; razorpayOrderId: string };

const clean = (s: unknown, max = 200) => String(s ?? "").trim().slice(0, max);

function validate(input: CheckoutInput) {
  const v = {
    name: clean(input.name, 80),
    phone: clean(input.phone, 20).replace(/[\s-]/g, "").replace(/^\+?91/, ""),
    email: clean(input.email, 120),
    address: clean(input.address, 300),
    city: clean(input.city, 60),
    state: clean(input.state, 60),
    pincode: clean(input.pincode, 10),
  };
  if (v.name.length < 2) return { error: "Please enter your full name." };
  if (!/^[6-9]\d{9}$/.test(v.phone)) return { error: "Please enter a valid 10-digit mobile number." };
  if (!/^\S+@\S+\.\S+$/.test(v.email)) return { error: "Please enter a valid email." };
  if (v.address.length < 8) return { error: "Please enter your full delivery address." };
  if (!v.city || !v.state) return { error: "Please enter your city and state." };
  if (!/^\d{6}$/.test(v.pincode)) return { error: "Please enter a valid 6-digit pincode." };
  if (input.method !== "cod" && input.method !== "online") return { error: "Choose a payment method." };
  if (!Array.isArray(input.items) || input.items.length === 0) return { error: "Your bag is empty." };
  // merge duplicate lines
  const merged = new Map<string, { id: string; size: string; qty: number }>();
  for (const it of input.items.slice(0, 30)) {
    const qty = Math.floor(Number(it.qty));
    if (!it.id || !it.size || !(qty > 0) || qty > 10) return { error: "One of the items in your bag is invalid." };
    const k = `${it.id}|${it.size}`;
    const prev = merged.get(k);
    merged.set(k, { id: String(it.id), size: String(it.size), qty: (prev?.qty ?? 0) + qty });
  }
  return { value: { ...v, items: [...merged.values()] } };
}

const orderNumber = () => {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `NM${ymd}-${randomBytes(3).toString("hex").toUpperCase()}`;
};

/**
 * Re-prices the bag from the database, reserves the stock and records the order, all in one transaction.
 * COD orders are final here. Online orders wait for payment; if it is abandoned the stock is released.
 */
export async function placeOrder(input: CheckoutInput): Promise<PlaceResult> {
  const session = await getSession();
  if (!session) return { ok: false, error: "Please sign in to place your order.", needsLogin: true };

  const checked = validate(input);
  if ("error" in checked) return { ok: false, error: checked.error! };
  const v = checked.value;

  await releaseStalePending();
  const client = await getPool().connect();
  let orderNo = "";
  let total = 0;
  try {
    await client.query("BEGIN");
    const ids = [...new Set(v.items.map((i) => i.id))];
    const { rows } = await client.query<{ id: string; name: string; price: number; image: string; color: string; stock: Record<string, number>; active: boolean }>(
      "SELECT id, name, price, image, color, stock, active FROM products WHERE id = ANY($1) FOR UPDATE",
      [ids]
    );
    const byId = new Map(rows.map((r) => [r.id, r]));
    const items: OrderItem[] = [];
    for (const it of v.items) {
      const p = byId.get(it.id);
      if (!p || !p.active) {
        await client.query("ROLLBACK");
        return { ok: false, error: "An item in your bag is no longer available. Please remove it and try again." };
      }
      const have = p.stock?.[it.size] ?? 0;
      if (have < it.qty) {
        await client.query("ROLLBACK");
        return {
          ok: false,
          error: have > 0 ? `Only ${have} left of ${p.name} in size ${it.size}. Please update your bag.` : `${p.name} in size ${it.size} just sold out. Please update your bag.`,
        };
      }
      p.stock = { ...p.stock, [it.size]: have - it.qty };
      items.push({ id: p.id, name: p.name, image: p.image, color: p.color, size: it.size, qty: it.qty, price: p.price });
    }
    for (const p of byId.values()) {
      await client.query("UPDATE products SET stock = $2, updated_at = now() WHERE id = $1", [p.id, JSON.stringify(p.stock)]);
    }
    const subtotal = items.reduce((a, i) => a + i.price * i.qty, 0);
    const shipping = shippingFor(subtotal);
    total = subtotal + shipping;
    orderNo = orderNumber();
    await client.query(
      `INSERT INTO orders (order_no, user_id, customer_name, phone, email, address, city, state, pincode, items, subtotal, shipping, total, payment_method, payment_status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`,
      [orderNo, session.user.id, v.name, v.phone, v.email, v.address, v.city, v.state, v.pincode, JSON.stringify(items),
        subtotal, shipping, total, input.method, input.method === "cod" ? "cod" : "pending"]
    );
    await client.query("COMMIT");
  } catch (e) {
    await client.query("ROLLBACK").catch(() => {});
    console.error("placeOrder failed", e);
    return { ok: false, error: "We couldn't place your order. Please try again." };
  } finally {
    client.release();
  }

  updateTag(PRODUCTS_TAG);

  if (input.method === "cod") return { ok: true, orderNo, mode: "cod" };

  const keys = razorpayKeys();
  if (!keys) return { ok: true, orderNo, mode: "demo", amount: total };

  try {
    const res = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Basic " + Buffer.from(`${keys.keyId}:${keys.secret}`).toString("base64"),
      },
      body: JSON.stringify({ amount: total * 100, currency: "INR", receipt: orderNo }),
    });
    if (!res.ok) throw new Error(`Razorpay ${res.status}`);
    const rzp = (await res.json()) as { id: string };
    await getPool().query("UPDATE orders SET razorpay_order_id = $2 WHERE order_no = $1", [orderNo, rzp.id]);
    return { ok: true, orderNo, mode: "razorpay", amount: total, keyId: keys.keyId, razorpayOrderId: rzp.id };
  } catch (e) {
    console.error("Razorpay order failed", e);
    await releaseOrder(orderNo, session.user.id);
    return { ok: false, error: "Online payment is unavailable right now. Please choose Cash on Delivery or try again." };
  }
}

async function ownedPendingOrder(orderNo: string) {
  const session = await getSession();
  if (!session) return null;
  const order = await getOrderByNo(clean(orderNo, 40));
  if (!order || order.userId !== session.user.id || order.paymentMethod !== "online" || order.paymentStatus !== "pending") return null;
  return order;
}

async function markPaid(orderNo: string, paymentId: string) {
  await getPool().query(
    "UPDATE orders SET payment_status = 'paid', razorpay_payment_id = $2 WHERE order_no = $1 AND payment_status = 'pending'",
    [orderNo, paymentId]
  );
}

/** Razorpay success callback: trust it only after checking the signature with our secret. */
export async function verifyRazorpayPayment(input: { orderNo: string; razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) {
  const keys = razorpayKeys();
  const order = await ownedPendingOrder(input.orderNo);
  if (!keys || !order || order.razorpayOrderId !== input.razorpay_order_id) return { ok: false as const, error: "Payment could not be matched to your order." };
  const expected = createHmac("sha256", keys.secret).update(`${input.razorpay_order_id}|${input.razorpay_payment_id}`).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(String(input.razorpay_signature ?? ""));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return { ok: false as const, error: "Payment verification failed. If money was debited, contact us." };
  await markPaid(order.orderNo, clean(input.razorpay_payment_id, 60));
  return { ok: true as const, orderNo: order.orderNo };
}

/** Demo mode only (no Razorpay keys configured): the simulated gateway marks the order paid. */
export async function confirmDemoPayment(orderNo: string) {
  if (razorpayKeys()) return { ok: false as const, error: "Demo payments are disabled." };
  const order = await ownedPendingOrder(orderNo);
  if (!order) return { ok: false as const, error: "Order not found." };
  await markPaid(order.orderNo, `demo_${randomBytes(6).toString("hex")}`);
  return { ok: true as const, orderNo: order.orderNo };
}

async function releaseOrder(orderNo: string, userId: string) {
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const { rows } = await client.query<{ items: OrderItem[] }>(
      "UPDATE orders SET payment_status = 'failed', status = 'cancelled' WHERE order_no = $1 AND user_id = $2 AND payment_status = 'pending' RETURNING items",
      [orderNo, userId]
    );
    if (rows[0]) await restock(client, rows[0].items);
    await client.query("COMMIT");
  } catch (e) {
    await client.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    client.release();
  }
}

/** The customer closed the payment window: release the reserved stock. */
export async function cancelPendingPayment(orderNo: string) {
  const order = await ownedPendingOrder(orderNo);
  if (!order) return { ok: false as const };
  await releaseOrder(order.orderNo, order.userId);
  updateTag(PRODUCTS_TAG);
  return { ok: true as const };
}
