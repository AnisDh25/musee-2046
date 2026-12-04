import type { Correction, Undo, Value, WorkingRecord } from "../types";
import { PLACEHOLDER } from "./rules";
import { getPath, setPath, type State } from "./state";

// Application et annulation des corrections. Une correction refusée ne modifie rien.

export type ApplyCode = "INPUT_REQUIRED" | "INPUT_INVALID" | "NOT_FOUND" | "ID_TAKEN";
export type ApplyResult = { ok: true; undo: Undo } | { ok: false; code: ApplyCode; message: string };

const ID_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const TYPES = ["permanente", "ephemere"];
const SOURCES = ["museum", "demo"];
const MAX_TEXT = 4000;

const fail = (code: ApplyCode, message: string): ApplyResult => ({ ok: false, code, message });
type Parsed = { ok: true; value: unknown } | { ok: false; code: ApplyCode; message: string };

/** Valide la valeur saisie selon le champ visé. */
function parseInput(s: State, c: Correction, raw: string): Parsed {
  const field = c.viewsKey ? "views" : (c.field ?? "");
  const bad = (message: string): Parsed => ({ ok: false, code: "INPUT_INVALID", message });
  if (c.options?.length && !c.options.includes(raw)) return bad(`Valeur « ${raw} » hors de la liste : ${c.options.join(", ")}.`);
  switch (field) {
    case "annee": {
      const y = Number(raw);
      return /^\d{4}$/.test(raw) && y >= 2006 && y <= 2046 ? { ok: true, value: y } : bad("L'année doit être un entier entre 2006 et 2046.");
    }
    case "views": {
      const v = Number(raw);
      return /^\d+$/.test(raw) && Number.isSafeInteger(v) ? { ok: true, value: v } : bad("Le nombre de vues doit être un entier positif ou nul.");
    }
    case "salle":
      return s.rooms.includes(raw) ? { ok: true, value: raw } : bad(`Salle inconnue. Salles valides : ${s.rooms.join(", ")}.`);
    case "type":
      return TYPES.includes(raw) ? { ok: true, value: raw } : bad(`Type invalide ; valeurs admises : ${TYPES.join(", ")}.`);
    case "source":
      return SOURCES.includes(raw) ? { ok: true, value: raw } : bad(`Source invalide ; valeurs admises : ${SOURCES.join(", ")}.`);
    case "id":
      if (!ID_RE.test(raw) || raw.length > 80) return bad("Identifiant invalide : minuscules, chiffres et tirets uniquement.");
      if (raw !== c.recordId && s.records.some((r) => r.id === raw)) return { ok: false, code: "ID_TAKEN", message: `L'identifiant « ${raw} » est déjà utilisé.` };
      return { ok: true, value: raw };
    default:
      if (raw.length > MAX_TEXT) return bad(`Texte trop long (${MAX_TEXT} caractères au plus).`);
      if (PLACEHOLDER.test(raw)) return bad("Le texte saisi est encore un texte provisoire.");
      return { ok: true, value: raw };
  }
}

/** Valeur à écrire : saisie (validée) ou valeur proposée par la règle. */
function resolveValue(s: State, c: Correction, input?: string | null): Parsed {
  if (c.needsInput) {
    const raw = (input ?? "").trim();
    if (!raw) return { ok: false, code: "INPUT_REQUIRED", message: "Une valeur doit être saisie pour cette correction." };
    return parseInput(s, c, raw);
  }
  if (c.to === undefined) return { ok: false, code: "INPUT_REQUIRED", message: "Aucune valeur proposée pour cette correction." };
  return { ok: true, value: structuredClone(c.to) };
}

/** Remplace le contenu d'un objet en conservant son identité (les tables partagent la référence). */
function refill<V>(obj: Record<string, V>, entries: [string, V][]) {
  for (const k of Object.keys(obj)) delete obj[k];
  for (const [k, v] of entries) obj[k] = v;
}

const newUndo = (s: State): Undo => ({ records: [], recordIndex: {}, removeRecordIds: [], tours: [], views: {}, displayed: {}, viewsKeys: Object.keys(s.views) });

function renameRecord(s: State, idx: number, newId: string, undo: Undo) {
  const old = s.records[idx];
  const oldId = old.id;
  undo.records.push(structuredClone(old));
  undo.recordIndex[oldId] = idx;
  undo.removeRecordIds.push(newId);
  s.records[idx] = { ...structuredClone(old), id: newId };
  for (const t of s.tours) {
    if (!t.etapes.includes(oldId)) continue;
    undo.tours.push(structuredClone(t));
    t.etapes = t.etapes.map((e) => (e === oldId ? newId : e));
  }
  if (oldId in s.views) {
    undo.views[oldId] = s.views[oldId];
    undo.views[newId] = s.views[newId] ?? null;
    refill(s.views, Object.entries(s.views).filter(([k]) => k !== newId).map(([k, v]) => [k === oldId ? newId : k, v]));
  }
}

/** Applique une correction sur l'état fourni (modifié sur place). Rien n'est modifié en cas de refus. */
export function applyCorrection(s: State, c: Correction, input?: string | null): ApplyResult {
  const undo = newUndo(s);

  if (c.kind === "delete_record") {
    const idx = s.records.findIndex((r) => r.id === c.recordId);
    if (idx < 0) return fail("NOT_FOUND", `Enregistrement « ${c.recordId} » introuvable.`);
    undo.records.push(structuredClone(s.records[idx]));
    undo.recordIndex[c.recordId!] = idx;
    s.records.splice(idx, 1);
    return { ok: true, undo };
  }

  if (c.kind === "remove_reference") {
    if (c.tourSlug !== undefined) {
      const tour = s.tours.find((t) => t.slug === c.tourSlug);
      if (!tour || c.stepIndex === undefined || tour.etapes[c.stepIndex] !== c.stepId) {
        return fail("NOT_FOUND", "La visite a changé : l'étape visée n'est plus à cette position.");
      }
      undo.tours.push(structuredClone(tour));
      tour.etapes.splice(c.stepIndex, 1);
      return { ok: true, undo };
    }
    if (c.viewsKey !== undefined) {
      if (!(c.viewsKey in s.views)) return fail("NOT_FOUND", `Compteur « ${c.viewsKey} » introuvable.`);
      undo.views[c.viewsKey] = s.views[c.viewsKey];
      delete s.views[c.viewsKey];
      return { ok: true, undo };
    }
    return fail("NOT_FOUND", "Référence à retirer non précisée.");
  }

  // fix_field · reclassify · needs_input
  const v = resolveValue(s, c, input);
  if (!v.ok) return v;

  if (c.displayedKey !== undefined) {
    if (!(c.displayedKey in s.displayed)) return fail("NOT_FOUND", `Valeur affichée « ${c.displayedKey} » introuvable.`);
    undo.displayed[c.displayedKey] = s.displayed[c.displayedKey];
    s.displayed[c.displayedKey] = v.value as Value;
    return { ok: true, undo };
  }
  if (c.viewsKey !== undefined) {
    if (!(c.viewsKey in s.views)) return fail("NOT_FOUND", `Compteur « ${c.viewsKey} » introuvable.`);
    undo.views[c.viewsKey] = s.views[c.viewsKey];
    s.views[c.viewsKey] = v.value as number;
    return { ok: true, undo };
  }

  const idx = s.records.findIndex((r) => r.id === c.recordId);
  if (idx < 0 || !c.field) return fail("NOT_FOUND", `Enregistrement « ${c.recordId} » introuvable.`);
  if (c.field === "id") {
    renameRecord(s, idx, v.value as string, undo);
    return { ok: true, undo };
  }
  const old = s.records[idx];
  if (c.field.includes(".") && getPath(old, c.field.split(".").slice(0, -1).join(".")) === undefined) {
    return fail("NOT_FOUND", `Champ « ${c.field} » introuvable.`);
  }
  const next: WorkingRecord = structuredClone(old);
  setPath(next, c.field, v.value);
  undo.records.push(structuredClone(old));
  undo.recordIndex[old.id] = idx;
  s.records[idx] = next;
  return { ok: true, undo };
}

/** Annule une correction : rétablit exactement l'état antérieur (positions et ordre des clés compris). */
export function undoCorrection(s: State, u: Undo) {
  for (const id of u.removeRecordIds) {
    const i = s.records.findIndex((r) => r.id === id);
    if (i >= 0) s.records.splice(i, 1);
  }
  const olds = [...u.records].sort((a, b) => (u.recordIndex[a.id] ?? 0) - (u.recordIndex[b.id] ?? 0));
  for (const r of olds) {
    const i = s.records.findIndex((x) => x.id === r.id);
    if (i >= 0) s.records[i] = structuredClone(r);
    else s.records.splice(Math.min(u.recordIndex[r.id] ?? s.records.length, s.records.length), 0, structuredClone(r));
  }

  for (const t of u.tours) {
    const i = s.tours.findIndex((x) => x.slug === t.slug);
    if (i >= 0) s.tours[i] = structuredClone(t);
    else s.tours.push(structuredClone(t));
  }

  for (const [k, v] of Object.entries(u.views)) {
    if (v === null) delete s.views[k];
    else s.views[k] = v;
  }
  if (u.viewsKeys) {
    const order = new Map(u.viewsKeys.map((k, i) => [k, i]));
    refill(s.views, Object.entries(s.views).sort(([a], [b]) => (order.get(a) ?? 1e9) - (order.get(b) ?? 1e9)));
  }

  for (const [k, v] of Object.entries(u.displayed)) {
    if (v === null) delete s.displayed[k];
    else s.displayed[k] = v;
  }
}
