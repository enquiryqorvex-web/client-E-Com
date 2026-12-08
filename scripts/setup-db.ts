/**
 * One-time / idempotent database setup:
 *   npm run db:setup            create tables, seed the catalog and owner accounts (safe to re-run)
 *   npm run db:reset            wipe orders, customer accounts and the catalog, then seed again (demo reset)
 */
import { getMigrations } from "better-auth/db/migration";
import { auth } from "../src/lib/auth";
import { getPool } from "../src/lib/db";
import { seedProducts as products } from "../src/lib/products";

async function main() {
  const pool = getPool();

  // 1. Better Auth tables (user, session, account, verification)
  const { runMigrations } = await getMigrations(auth.options);
  await runMigrations();
  console.log("auth tables ready");

  // 2. Shop tables
  await pool.query(`
    CREATE TABLE IF NOT EXISTS products (
      id          text PRIMARY KEY,
      name        text NOT NULL,
      description text NOT NULL DEFAULT '',
      category    text NOT NULL,
      color       text NOT NULL DEFAULT '',
      price       integer NOT NULL CHECK (price >= 0),
      mrp         integer,
      image       text NOT NULL,
      tag         text,
      stock       jsonb NOT NULL DEFAULT '{}'::jsonb,
      active      boolean NOT NULL DEFAULT true,
      sort        integer NOT NULL DEFAULT 0,
      created_at  timestamptz NOT NULL DEFAULT now(),
      updated_at  timestamptz NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS orders (
      id                  serial PRIMARY KEY,
      order_no            text UNIQUE NOT NULL,
      user_id             text NOT NULL,
      customer_name       text NOT NULL,
      phone               text NOT NULL,
      email               text NOT NULL,
      address             text NOT NULL,
      city                text NOT NULL,
      state               text NOT NULL,
      pincode             text NOT NULL,
      items               jsonb NOT NULL,
      subtotal            integer NOT NULL,
      shipping            integer NOT NULL,
      total               integer NOT NULL,
      payment_method      text NOT NULL,
      payment_status      text NOT NULL,
      razorpay_order_id   text,
      razorpay_payment_id text,
      status              text NOT NULL DEFAULT 'placed',
      created_at          timestamptz NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS orders_user_idx ON orders(user_id);
    CREATE INDEX IF NOT EXISTS orders_created_idx ON orders(created_at DESC);
  `);
  console.log("shop tables ready");

  if (process.argv.includes("--reset")) {
    const owners = (process.env.OWNER_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
    await pool.query("DELETE FROM orders");
    const { rows: users } = await pool.query<{ id: string }>(`SELECT id FROM "user" WHERE NOT (lower(email) = ANY($1))`, [owners]);
    const ids = users.map((u) => u.id);
    await pool.query(`DELETE FROM "session" WHERE "userId" = ANY($1)`, [ids]);
    await pool.query(`DELETE FROM "account" WHERE "userId" = ANY($1)`, [ids]);
    await pool.query(`DELETE FROM "user" WHERE id = ANY($1)`, [ids]);
    await pool.query("DELETE FROM products");
    console.log(`reset: removed orders, ${ids.length} customer account(s) and the catalog`);
  }

  // 3. Seed the catalog once
  const { rows } = await pool.query("SELECT count(*)::int AS n FROM products");
  if (rows[0].n === 0) {
    for (const [i, p] of products.entries()) {
      // a believable spread of stock, with a couple of low-stock pieces for the dashboard
      const low = i % 7 === 3;
      const stock = low ? { S: 0, M: 2, L: 1, XL: 0, XXL: 0 } : { S: 4 + (i % 3), M: 8, L: 7, XL: 5, XXL: 2 + (i % 2) };
      await pool.query(
        `INSERT INTO products (id,name,description,category,color,price,mrp,image,tag,stock,sort)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
        [p.id, p.name, p.description, p.category, p.color, p.price, p.mrp ?? null, p.image, p.tag ?? null, JSON.stringify(stock), i]
      );
    }
    console.log(`seeded ${products.length} products`);
  } else {
    console.log(`catalog already has ${rows[0].n} products`);
  }

  // 4. Owner accounts
  const emails = (process.env.OWNER_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
  const password = process.env.OWNER_PASSWORD;
  if (!password) throw new Error("OWNER_PASSWORD is not set");
  for (const email of emails) {
    const hit = await pool.query(`SELECT 1 FROM "user" WHERE lower(email) = $1`, [email]);
    if (hit.rowCount) {
      console.log(`owner ${email} exists`);
      continue;
    }
    await auth.api.signUpEmail({ body: { email, password, name: "NM Owner" } });
    console.log(`owner ${email} created`);
  }

  await pool.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
