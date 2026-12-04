import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { emptyTables, type Store, type Tables } from "../types";

/** Stockage JSON local (démo et auto-test). Écritures sérialisées et atomiques ; historique append-only. */
export class FileStore implements Store {
  private queue: Promise<unknown> = Promise.resolve();

  constructor(readonly file: string) {}

  async read(): Promise<Tables> {
    try {
      const raw = JSON.parse(await readFile(this.file, "utf8")) as Partial<Tables>;
      return { ...emptyTables(), ...raw, meta: { ...(raw.meta ?? {}) } };
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === "ENOENT") return emptyTables();
      throw e;
    }
  }

  mutate<T>(fn: (tables: Tables) => T): Promise<T> {
    const run = async (): Promise<T> => {
      const tables = await this.read();
      const before = JSON.stringify(tables.audit);
      const count = tables.audit.length;
      const result = fn(tables);
      if (tables.audit.length < count || JSON.stringify(tables.audit.slice(0, count)) !== before) {
        throw new Error("AUDIT_APPEND_ONLY: modification de l'historique interdite");
      }
      await mkdir(path.dirname(this.file), { recursive: true });
      const tmp = `${this.file}.${process.pid}.${Date.now()}.tmp`;
      await writeFile(tmp, JSON.stringify(tables));
      await rename(tmp, this.file);
      return result;
    };
    const pending = this.queue.then(run, run);
    this.queue = pending.catch(() => undefined);
    return pending;
  }
}
