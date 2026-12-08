import { Pool } from "pg";

// One pool per server instance, created on first use so `next build` never needs a live connection.
let pool: Pool | null = null;

export function getPool() {
  if (!pool) {
    // Neon URLs say sslmode=require; pg already treats that as verify-full, say so explicitly to keep logs quiet
    const url = process.env.DATABASE_URL?.replace("sslmode=require", "sslmode=verify-full");
    pool = new Pool({ connectionString: url, max: 5 });
  }
  return pool;
}
