import path from "node:path";
import { FileStore } from "./file-store";
import { SupabaseStore } from "./supabase-store";
import type { Store } from "../types";

const g = globalThis as unknown as { __verifStore?: Store };

/** Supabase (table verification_state) en production et sur Vercel, dont le disque est en lecture seule ;
 * fichier JSON local uniquement pour le développement et l'auto-test. */
export function getStore(): Store {
  if (!g.__verifStore) {
    const mode = process.env.VERIFICATION_MODE === "production";
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const onVercel = Boolean(process.env.VERCEL) && process.env.VERIFICATION_STORE !== "file";
    if (mode || onVercel || process.env.VERIFICATION_STORE === "supabase") {
      if (!url || !key) throw new Error("Supabase verification storage requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY");
      g.__verifStore = new SupabaseStore(url, key);
    } else {
      const dir = process.env.VERIFICATION_DATA_DIR ?? path.join(process.cwd(), ".data", "verification");
      g.__verifStore = new FileStore(path.join(dir, "store.json"));
    }
  }
  return g.__verifStore;
}
