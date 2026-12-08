"use server";
import { randomBytes } from "node:crypto";
import { refresh, updateTag } from "next/cache";
import { getPool } from "@/lib/db";
import { PRODUCTS_TAG } from "@/lib/catalog";
import { getOwnerSession, restock, type OrderItem } from "@/lib/orders";
import { CATEGORIES, SIZES, type Category } from "@/lib/products";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/store";

type Result = { ok: true; id?: string } | { ok: false; error: string };

async function guard() {
  const s = await getOwnerSession();
  if (!s) throw new Error("Not authorised");
  return s;
}

export async function updateOrderStatus(orderNo: string, status: OrderStatus): Promise<Result> {
  await guard();
  if (!ORDER_STATUSES.includes(status)) return { ok: false, error: "Unknown status." };
  const client = await getPool().connect();
  let restocked = false;
  try {
    await client.query("BEGIN");
    const { rows } = await client.query<{ status: OrderStatus; payment_status: string; items: OrderItem[] }>(
      "SELECT status, payment_status, items FROM orders WHERE order_no = $1 FOR UPDATE",
      [orderNo]
    );
    const o = rows[0];
    if (!o) {
      await client.query("ROLLBACK");
      return { ok: false, error: "Order not found." };
    }
    if (o.status === "cancelled" && status !== "cancelled") {
      await client.query("ROLLBACK");
      return { ok: false, error: "A cancelled order can't be reopened — its stock has been returned." };
    }
    if (status === "cancelled" && o.status !== "cancelled") {
      await restock(client, o.items);
      restocked = true;
    }
    await client.query("UPDATE orders SET status = $2 WHERE order_no = $1", [orderNo, status]);
    await client.query("COMMIT");
  } catch (e) {
    await client.query("ROLLBACK").catch(() => {});
    console.error(e);
    return { ok: false, error: "Couldn't update the order." };
  } finally {
    client.release();
  }
  if (restocked) updateTag(PRODUCTS_TAG);
  else refresh();
  return { ok: true };
}

export type ProductInput = {
  id?: string;
  name: string;
  description: string;
  category: Category;
  color: string;
  price: number;
  mrp?: number | null;
  image: string;
  tag?: string;
  stock: Record<string, number>;
  active: boolean;
};

const slug = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48) || "product";

export async function saveProduct(input: ProductInput): Promise<Result> {
  await guard();
  const name = String(input.name ?? "").trim().slice(0, 120);
  const description = String(input.description ?? "").trim().slice(0, 1200);
  const color = String(input.color ?? "").trim().slice(0, 40);
  const tag = String(input.tag ?? "").trim().slice(0, 24) || null;
  const image = String(input.image ?? "").trim();
  const price = Math.round(Number(input.price));
  const mrp = input.mrp ? Math.round(Number(input.mrp)) : null;

  if (name.length < 3) return { ok: false, error: "Give the product a name (at least 3 letters)." };
  if (!CATEGORIES.includes(input.category)) return { ok: false, error: "Choose a category." };
  if (!(price > 0) || price > 1_000_000) return { ok: false, error: "Enter a valid selling price." };
  if (mrp !== null && (!(mrp > 0) || mrp < price)) return { ok: false, error: "MRP should be higher than the selling price (or leave it empty)." };
  const isUrl = /^https:\/\/\S+$/i.test(image);
  const isData = /^data:image\/(jpeg|png|webp);base64,/.test(image);
  if (!isUrl && !isData) return { ok: false, error: "Add a product photo: upload one or paste an https image link." };
  if (isData && image.length > 3_000_000) return { ok: false, error: "That photo is too large. Please use a smaller image." };

  const stock: Record<string, number> = {};
  for (const s of SIZES) {
    const n = Math.floor(Number(input.stock?.[s] ?? 0));
    if (!(n >= 0) || n > 9999) return { ok: false, error: `Stock for size ${s} must be a number from 0 to 9999.` };
    stock[s] = n;
  }

  const pool = getPool();
  let id = input.id;
  if (id) {
    const r = await pool.query(
      `UPDATE products SET name=$2, description=$3, category=$4, color=$5, price=$6, mrp=$7, image=$8, tag=$9, stock=$10, active=$11, updated_at=now() WHERE id=$1`,
      [id, name, description, input.category, color, price, mrp, image, tag, JSON.stringify(stock), !!input.active]
    );
    if (!r.rowCount) return { ok: false, error: "Product not found." };
  } else {
    id = slug(name);
    const taken = await pool.query("SELECT 1 FROM products WHERE id = $1", [id]);
    if (taken.rowCount) id = `${id}-${randomBytes(2).toString("hex")}`;
    // new pieces appear first in "New Arrivals"
    await pool.query(
      `INSERT INTO products (id,name,description,category,color,price,mrp,image,tag,stock,active,sort)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,(SELECT COALESCE(MIN(sort),0) - 1 FROM products))`,
      [id, name, description, input.category, color, price, mrp, image, tag, JSON.stringify(stock), !!input.active]
    );
  }
  updateTag(PRODUCTS_TAG);
  return { ok: true, id };
}

export async function setProductActive(id: string, active: boolean): Promise<Result> {
  await guard();
  await getPool().query("UPDATE products SET active = $2, updated_at = now() WHERE id = $1", [id, active]);
  updateTag(PRODUCTS_TAG);
  return { ok: true };
}

/** Quick stock edit from the products table. */
export async function setStock(id: string, size: string, qty: number): Promise<Result> {
  await guard();
  const n = Math.floor(Number(qty));
  if (!(SIZES as readonly string[]).includes(size) || !(n >= 0) || n > 9999) return { ok: false, error: "Invalid stock." };
  await getPool().query(
    "UPDATE products SET stock = jsonb_set(stock, ARRAY[$2::text], to_jsonb($3::int)), updated_at = now() WHERE id = $1",
    [id, size, n]
  );
  updateTag(PRODUCTS_TAG);
  return { ok: true };
}
