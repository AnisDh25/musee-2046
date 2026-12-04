import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { emptyTables, type Store, type Tables } from "../types";

type Row = { version: number; payload: Tables };
const MAX_RETRIES = 6;

/** Shared, durable state in Supabase. Writes use a Postgres compare-and-swap RPC
 * so separate serverless instances cannot silently overwrite one another. */
export class SupabaseStore implements Store {
  private queue: Promise<unknown> = Promise.resolve();
  private db: SupabaseClient;

  constructor(url: string, serviceRoleKey: string) {
    this.db = createClient(url, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }

  async read(): Promise<Tables> {
    const { data, error } = await this.db.from("verification_state")
      .select("payload").eq("id", 1).maybeSingle();
    if (error) throw new Error(`Supabase read failed: ${error.message}`);
    return data?.payload ? { ...emptyTables(), ...(data.payload as Tables) } : emptyTables();
  }

  mutate<T>(fn: (tables: Tables) => T): Promise<T> {
    const run = async (): Promise<T> => {
      for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
        const { data, error } = await this.db.from("verification_state")
          .select("version,payload").eq("id", 1).maybeSingle();
        if (error) throw new Error(`Supabase read failed: ${error.message}`);
        const row = data as Row | null;
        const tables = row?.payload
          ? { ...emptyTables(), ...row.payload }
          : emptyTables();
        const before = JSON.stringify(tables.audit);
        const result = fn(tables);
        if (tables.audit.length < JSON.parse(before).length ||
            JSON.stringify(tables.audit.slice(0, JSON.parse(before).length)) !== before) {
          throw new Error("AUDIT_APPEND_ONLY: modification de l'historique interdite");
        }
        const { data: saved, error: writeError } = await this.db.rpc("verification_write_state", {
          expected_version: row?.version ?? 0,
          new_payload: tables,
        });
        if (writeError) throw new Error(`Supabase write failed: ${writeError.message}`);
        if (saved === true) return result;
      }
      throw new Error("VERIFICATION_WRITE_CONFLICT: too many concurrent updates");
    };
    const pending = this.queue.then(run, run);
    this.queue = pending.catch(() => undefined);
    return pending;
  }
}
