import { cacheTag } from "next/cache";
import { getPool } from "./db";
import type { Category, Product } from "./products";

export const PRODUCTS_TAG = "products";

type Row = {
  id: string; name: string; description: string; category: Category; color: string;
  price: number; mrp: number | null; image: string; tag: string | null;
  stock: Record<string, number>; active: boolean;
};

const toProduct = (r: Row): Product => ({
  id: r.id, name: r.name, description: r.description, category: r.category, color: r.color,
  price: r.price, mrp: r.mrp ?? undefined, image: r.image, tag: r.tag ?? undefined,
  stock: r.stock ?? {}, active: r.active,
});

const COLS = "id,name,description,category,color,price,mrp,image,tag,stock,active";

/** Every product shown on the storefront. Cached; the owner portal refreshes it with updateTag. */
export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheTag(PRODUCTS_TAG);
  const { rows } = await getPool().query<Row>(`SELECT ${COLS} FROM products WHERE active ORDER BY sort ASC, created_at DESC`);
  return rows.map(toProduct);
}

export async function getProduct(id: string): Promise<Product | undefined> {
  "use cache";
  cacheTag(PRODUCTS_TAG);
  const { rows } = await getPool().query<Row>(`SELECT ${COLS} FROM products WHERE id = $1 AND active`, [id]);
  return rows[0] ? toProduct(rows[0]) : undefined;
}

/** Owner portal: includes hidden products, never cached. */
export async function getAllProductsUncached(): Promise<Product[]> {
  const { rows } = await getPool().query<Row>(`SELECT ${COLS} FROM products ORDER BY sort ASC, created_at DESC`);
  return rows.map(toProduct);
}
