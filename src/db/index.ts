import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

// DB bersifat opsional: core flow (wizard + generate) berjalan tanpa database.
// getDb() melempar error hanya jika endpoint persistence dipakai tanpa DATABASE_URL.
export function getDb() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL belum di-set. Tambahkan ke .env untuk mengaktifkan fitur simpan PRD.");
  }
  const sql = neon(url);
  return drizzle(sql, { schema });
}
