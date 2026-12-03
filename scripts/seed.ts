// Remplit Supabase avec src/data/museum.ts
// Usage : npx tsx --env-file=.env.local scripts/seed.ts
import { createClient } from "@supabase/supabase-js";
import { salles, exhibits, visites } from "../src/data/museum";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("NEXT_PUBLIC_SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont requis (.env.local).");
  process.exit(1);
}

const db = createClient(url, key, { auth: { persistSession: false } });

async function upsert(table: string, rows: object[], onConflict: string) {
  const { error } = await db.from(table).upsert(rows, { onConflict });
  if (error) throw new Error(`${table}: ${error.message}`);
  console.log(`✓ ${table}: ${rows.length} lignes`);
}

async function main() {
  await upsert("salles", salles, "slug");
  await upsert("exhibits", exhibits, "id");
  await upsert("visites", visites, "slug");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
