import path from "node:path";
import { FileStore } from "./file-store";
import { SupabaseStore } from "./supabase-store";
import type { Store } from "../types";

const g = globalThis as unknown as { __verifStore?: Store };

/** Production uses durable Supabase storage; JSON files are only for local demos/tests. */
export function getStore(): Store {
  if (!g.__verifStore) {
    const mode = process.env.VERIFICATION_MODE === "production";
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (mode || process.env.VERIFICATION_STORE === "supabase") {
      if (!url || !key) throw new Error("Supabase verification storage requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY");
      g.__verifStore = new SupabaseStore(url, key);
    } else {
      const dir = process.env.VERIFICATION_DATA_DIR ?? path.join(process.cwd(), ".data", "verification");
      g.__verifStore = new FileStore(path.join(dir, "store.json"));
    }
  }
  return g.__verifStore;
}
