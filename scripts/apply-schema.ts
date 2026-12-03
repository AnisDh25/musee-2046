// Applique supabase/schema.sql sur la base Postgres
// Usage : npx tsx --env-file=.env.local scripts/apply-schema.ts
import { readFileSync } from "node:fs";
import { Client } from "pg";

const url = process.env.POSTGRES_URL_NON_POOLING ?? process.env.POSTGRES_URL;
if (!url) {
  console.error("POSTGRES_URL_NON_POOLING (ou POSTGRES_URL) est requis (.env.local).");
  process.exit(1);
}

const sql = readFileSync("supabase/schema.sql", "utf8");
const client = new Client({
  connectionString: url.replace(/[?&]sslmode=[^&]*/, ""),
  ssl: { rejectUnauthorized: false },
});

async function main() {
  await client.connect();
  await client.query(sql);
  await client.end();
  console.log("✓ schéma appliqué");
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
