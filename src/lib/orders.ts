import { headers } from "next/headers";
import { auth, isOwnerEmail } from "./auth";
import { getPool } from "./db";
import type { OrderStatus } from "./store";

export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}

/** Signed-in owner session, or null. Use in every owner page and action. */
export async function getOwnerSession() {
  const s = await getSession();
  return s && isOwnerEmail(s.user.email) ? s : null;
}

export type OrderItem = { id: string; name: string; image: string; color: string; size: string; qty: number; price: number };

export type Order = {
  id: number;
  orderNo: string;
  userId: string;
  customerName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
  paymentMethod: "cod" | "online";
  paymentStatus: "cod" | "pending" | "paid" | "failed";
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  status: OrderStatus;
  createdAt: string;
};

type Row = {
  id: number; order_no: string; user_id: string; customer_name: string; phone: string; email: string;
  address: string; city: string; state: string; pincode: string; items: OrderItem[];
  subtotal: number; shipping: number; total: number; payment_method: Order["paymentMethod"];
  payment_status: Order["paymentStatus"]; razorpay_order_id: string | null; razorpay_payment_id: string | null;
  status: OrderStatus; created_at: Date;
};

export const toOrder = (r: Row): Order => ({
  id: r.id, orderNo: r.order_no, userId: r.user_id, customerName: r.customer_name, phone: r.phone, email: r.email,
  address: r.address, city: r.city, state: r.state, pincode: r.pincode, items: r.items,
  subtotal: r.subtotal, shipping: r.shipping, total: r.total, paymentMethod: r.payment_method,
  paymentStatus: r.payment_status, razorpayOrderId: r.razorpay_order_id, razorpayPaymentId: r.razorpay_payment_id,
  status: r.status, createdAt: r.created_at.toISOString(),
});

export async function getOrdersForUser(userId: string) {
  const { rows } = await getPool().query<Row>("SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC LIMIT 100", [userId]);
  return rows.map(toOrder);
}

export async function getOrderByNo(orderNo: string) {
  const { rows } = await getPool().query<Row>("SELECT * FROM orders WHERE order_no = $1", [orderNo]);
  return rows[0] ? toOrder(rows[0]) : null;
}

export async function getAllOrders(filter?: { status?: string }) {
  const where = filter?.status && filter.status !== "all" ? "WHERE status = $1" : "";
  const { rows } = await getPool().query<Row>(
    `SELECT * FROM orders ${where} ORDER BY created_at DESC LIMIT 500`,
    where ? [filter!.status] : []
  );
  return rows.map(toOrder);
}

/** Put the units of a cancelled or unpaid order back on the shelf. Runs inside the caller's transaction. */
export async function restock(client: { query: (q: string, v: unknown[]) => Promise<unknown> }, items: OrderItem[]) {
  for (const it of items) {
    await client.query(
      `UPDATE products SET stock = jsonb_set(stock, ARRAY[$2::text], to_jsonb(COALESCE((stock->>$2)::int, 0) + $3::int)), updated_at = now() WHERE id = $1`,
      [it.id, it.size, it.qty]
    );
  }
}

export const razorpayKeys = () => {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const secret = process.env.RAZORPAY_KEY_SECRET?.trim();
  return keyId && secret ? { keyId, secret } : null;
};

/**
 * Online orders whose payment never finished (tab closed mid-payment) hold stock.
 * Release anything still unpaid after 30 minutes. Cheap; called on checkout and in the owner portal.
 */
export async function releaseStalePending() {
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const { rows } = await client.query<{ items: OrderItem[] }>(
      `UPDATE orders SET payment_status = 'failed', status = 'cancelled'
       WHERE payment_status = 'pending' AND created_at < now() - interval '30 minutes' RETURNING items`
    );
    for (const r of rows) await restock(client, r.items);
    await client.query("COMMIT");
    return rows.length;
  } catch (e) {
    await client.query("ROLLBACK").catch(() => {});
    console.error("releaseStalePending", e);
    return 0;
  } finally {
    client.release();
  }
}
