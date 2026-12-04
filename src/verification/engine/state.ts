import { createHash } from "node:crypto";
import type { Mode, Tables } from "../types";

/** Ce que les règles et les corrections voient : les données de travail, sans l'historique. */
export type State = Pick<Tables, "records" | "tours" | "views" | "viewsPrev" | "displayed" | "rooms"> & { mode: Mode };

/** Vue sur les tables : partage les mêmes objets, donc une correction appliquée ici modifie les tables. */
export const toState = (t: Tables): State => ({
  records: t.records,
  tours: t.tours,
  views: t.views,
  viewsPrev: t.viewsPrev,
  displayed: t.displayed,
  rooms: t.rooms,
  mode: t.meta.mode ?? "demo",
});

/** Copie indépendante (simulation : rien n'est écrit dans les tables). */
export const cloneState = (s: State): State => structuredClone(s);

/** JSON à clés triées : deux objets égaux donnent toujours la même empreinte. */
function stable(v: unknown): string {
  if (v === undefined) return "null";
  if (v === null || typeof v !== "object") return JSON.stringify(v);
  if (Array.isArray(v)) return `[${v.map(stable).join(",")}]`;
  const o = v as Record<string, unknown>;
  return `{${Object.keys(o).filter((k) => o[k] !== undefined).sort().map((k) => `${JSON.stringify(k)}:${stable(o[k])}`).join(",")}}`;
}

/** Empreinte SHA-256 tronquée, déterministe. */
export const hash = (v: unknown, length = 12): string => createHash("sha256").update(stable(v)).digest("hex").slice(0, length);

/** Lit un chemin « a.b.c » ; undefined si absent. */
export function getPath(obj: unknown, path: string): unknown {
  let cur: unknown = obj;
  for (const k of path.split(".")) {
    if (cur === null || typeof cur !== "object") return undefined;
    cur = (cur as Record<string, unknown>)[k];
  }
  return cur;
}

/** Écrit un chemin « a.b.c » (les objets intermédiaires doivent exister). */
export function setPath(obj: object, path: string, value: unknown): boolean {
  const keys = path.split(".");
  let cur: unknown = obj;
  for (const k of keys.slice(0, -1)) {
    if (cur === null || typeof cur !== "object") return false;
    cur = (cur as Record<string, unknown>)[k];
  }
  if (cur === null || typeof cur !== "object") return false;
  (cur as Record<string, unknown>)[keys[keys.length - 1]] = value;
  return true;
}
