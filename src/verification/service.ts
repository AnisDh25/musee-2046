import { randomUUID } from "node:crypto";
import type { Base } from "./base";
import { buildSeed } from "./demo";
import { applyCorrection, undoCorrection } from "./engine/corrections";
import { runRules } from "./engine/rules";
import { cloneState, hash, toState, type State } from "./engine/state";
import { DEFAULT_TARGET, TARGETS, derived, getTarget, type Target } from "./engine/targets";
import { SCHEMA_VERSION, type Anomaly, type AuditEntry, type Correction, type Decision, type Mode, type Store, type Tables, type Undo, type Value } from "./types";

export type Simulation = {
  anomalyId: string;
  targetId: string;
  status: "ready" | "needs_input" | "no_correction" | "invalid";
  message: string;
  original: Value;
  simulated: Value | null;
  delta: number | null;
  /** null tant que le résultat ne peut pas être simulé ; false = l'anomalie est réelle mais sans effet sur ce résultat. */
  changesResult: boolean | null;
  correction: Correction | null;
  fingerprint: string;
};

export type DecideInput = {
  anomalyId: string;
  decision: "accept" | "defer";
  justification: string;
  actor?: string;
  fingerprint: string;
  input?: string | null; // valeur saisie pour les corrections `needsInput`
};

export type DecideCode =
  | "JUSTIFICATION_REQUIRED" | "ANOMALY_NOT_FOUND" | "STALE_SIMULATION" | "ALREADY_RESOLVED"
  | "NO_CORRECTION" | "INPUT_REQUIRED" | "INPUT_INVALID" | "NOT_FOUND" | "ID_TAKEN";
export type DecideResult = { ok: true; decision: Decision; newValue: Value } | { ok: false; code: DecideCode; message: string };

const nowIso = () => new Date().toISOString();
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

function log(t: Tables, action: string, actor: string, details: Record<string, unknown>) {
  const e: AuditEntry = { id: randomUUID(), ts: nowIso(), action, actor, details };
  t.audit.push(e);
}

/** Empreinte des données dont dépend le résultat + de l'objet que la correction modifierait. */
export function fingerprint(s: State, target: Target, c: Correction | null, input?: string | null): string {
  const subject = c
    ? [
        c.recordId ? s.records.find((r) => r.id === c.recordId) ?? null : null,
        c.tourSlug ? s.tours.find((x) => x.slug === c.tourSlug) ?? null : null,
        c.viewsKey ? s.views[c.viewsKey] ?? null : null,
        c.displayedKey ? s.displayed[c.displayedKey] ?? null : null,
      ]
    : null;
  return hash([target.scopeData(s), subject, input?.trim() ?? null], 16);
}

/** Moteur de vérification : indépendant du reste du site, qui lit le musée uniquement via `loadBase`. */
export class VerificationService {
  constructor(
    private store: Store,
    private loadBase: () => Promise<Base>,
    private mode: Mode = "demo",
  ) {}

  private async seedInto(t: Tables, action: string, actor: string) {
    const seed = buildSeed(await this.loadBase(), this.mode === "demo");
    Object.assign(t, seed);
    t.meta.seededAt = nowIso();
    t.meta.schemaVersion = SCHEMA_VERSION;
    t.meta.mode = this.mode;
    log(t, action, actor, { records: t.records.length, mode: this.mode });
  }

  async init() {
    const base = await this.loadBase();
    const seed = buildSeed(base, this.mode === "demo");
    await this.store.mutate((t) => {
      const legacy = t.records.length > 0 && t.meta.schemaVersion !== SCHEMA_VERSION;
      const modeChanged = t.records.length > 0 && t.meta.mode !== this.mode;
      if (t.records.length && !legacy && !modeChanged) return;
      if (legacy || modeChanged) {
        // Ancien format : on repart d'un jeu propre mais l'historique (append-only) est conservé.
        t.anomalies = [];
        t.decisions = [];
      }
      Object.assign(t, seed);
      t.meta = { seededAt: nowIso(), schemaVersion: SCHEMA_VERSION, mode: this.mode };
      log(t, legacy ? "store.migrated" : modeChanged ? "dataset.mode_changed" : "dataset.seeded", "system", { records: t.records.length, mode: this.mode, schemaVersion: SCHEMA_VERSION });
    });
  }

  targets() {
    return TARGETS.map((t) => ({ id: t.id, kind: t.kind, label: t.label, rule: t.rule }));
  }

  private need(id: string): Target {
    const t = getTarget(id);
    if (!t) throw new Error(`Cible inconnue : ${id}`);
    return t;
  }

  /** Étape 1 — inspection / provenance. */
  async inspect(targetId = DEFAULT_TARGET, actor = "visitor") {
    const target = this.need(targetId);
    const t = await this.store.mutate((tb) => {
      log(tb, "result.inspected", actor, { targetId });
      return structuredClone(tb);
    });
    const s = toState(t);
    const sources =
      target.kind === "tour"
        ? (s.tours.find((x) => x.slug === target.params.tour)?.etapes ?? []).map((id, i) => ({
            kind: "tour-step", id, index: i + 1, exists: s.records.some((r) => r.id === id), titre: s.records.find((r) => r.id === id)?.titre,
          }))
        : target.kind === "views"
          ? Object.entries(s.views).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 10).map(([id, v]) => ({
              kind: "views", id, views: v, previous: s.viewsPrev[id] ?? null, exists: s.records.some((r) => r.id === id),
            }))
          : target.kind === "displayed"
            ? [{ kind: "displayed", id: target.params.key, shown: s.displayed[target.params.key!], recomputed: derived(target.params.key!, s) }]
            : target.scope(s).map((r) => ({ kind: "record", id: r.id, annee: r.annee, salle: r.salle, titre: r.titre, inventeurs: r.inventeurs, source: r.source }));
    return {
      target: { id: target.id, kind: target.kind, label: target.label, rule: target.rule },
      value: target.compute(s),
      sources,
      origin: { table: "copie de travail du moteur", mode: t.meta.mode ?? "demo", seededAt: t.meta.seededAt ?? null },
    };
  }

  /** Étape 2 — validation et détection (déterministe). */
  async validate(targetId = DEFAULT_TARGET, actor = "visitor"): Promise<Anomaly[]> {
    const target = this.need(targetId);
    return this.store.mutate((t) => {
      const found = runRules(toState(t), target);
      const ts = nowIso();
      const ids = new Set(found.map((f) => f.id));
      for (const f of found) {
        const ex = t.anomalies.find((x) => x.id === f.id);
        if (!ex) {
          t.anomalies.push({ ...f, detectedAt: ts, updatedAt: ts });
          log(t, "anomaly.detected", actor, { anomalyId: f.id, rule: f.rule, category: f.category, severity: f.severity, targetId, recordIds: f.recordIds });
        } else {
          ex.correction = f.correction;
          ex.reasons = f.reasons;
          if (ex.status === "resolved") {
            ex.status = "open";
            ex.updatedAt = ts;
            log(t, "anomaly.reopened", actor, { anomalyId: ex.id });
          }
        }
      }
      for (const ex of t.anomalies) {
        if (ex.targetId === targetId && ex.status !== "resolved" && !ids.has(ex.id)) {
          ex.status = "resolved";
          ex.updatedAt = ts;
          log(t, "anomaly.cleared", actor, { anomalyId: ex.id, reason: "plus détectée après revalidation" });
        }
      }
      log(t, "validation.run", actor, { targetId, found: found.length });
      return t.anomalies.filter((x) => x.targetId === targetId && x.status !== "resolved");
    });
  }

  /** Étape 3 — simulation SANS aucune écriture sur les données. */
  async simulate(anomalyId: string, input?: string | null, actor = "visitor"): Promise<Simulation | null> {
    return this.store.mutate((t) => {
      const a = t.anomalies.find((x) => x.id === anomalyId);
      const target = a && getTarget(a.targetId);
      if (!a || !target) return null;
      const s = toState(t);
      const original = target.compute(s);
      const base = { anomalyId, targetId: target.id, original, correction: a.correction, fingerprint: fingerprint(s, target, a.correction, input) };
      let sim: Simulation;
      if (!a.correction) {
        sim = { ...base, status: "no_correction", message: "Aucune correction automatique n'est possible : l'anomalie ne peut être que signalée.", simulated: null, delta: null, changesResult: null };
      } else if (a.correction.needsInput && !(input ?? "").trim()) {
        sim = { ...base, status: "needs_input", message: "Saisissez la valeur corrigée pour simuler son effet.", simulated: null, delta: null, changesResult: null };
      } else {
        const copy = cloneState(s);
        const r = applyCorrection(copy, a.correction, input);
        if (!r.ok) {
          sim = { ...base, status: "invalid", message: r.message, simulated: null, delta: null, changesResult: null };
        } else {
          const simulated = target.compute(copy);
          const changes = !same(original, simulated);
          sim = {
            ...base, status: "ready", original, simulated, changesResult: changes,
            delta: typeof original === "number" && typeof simulated === "number" ? simulated - original : null,
            message: changes ? "Le résultat affiché changerait." : "Anomalie réelle, mais la correction ne change pas ce résultat (écart : 0).",
          };
        }
      }
      log(t, "simulation.run", actor, { anomalyId, status: sim.status, original: sim.original, simulated: sim.simulated, changesResult: sim.changesResult });
      return sim;
    });
  }

  /** Étapes 4–5 — décision humaine + traçabilité. */
  async decide(input: DecideInput): Promise<DecideResult> {
    const actor = input.actor ?? "visitor";
    return this.store.mutate<DecideResult>((t) => {
      const reject = (code: DecideCode, message: string, extra: Record<string, unknown> = {}): DecideResult => {
        log(t, "decision.rejected", actor, { anomalyId: input.anomalyId, code, ...extra });
        return { ok: false, code, message };
      };
      const a = t.anomalies.find((x) => x.id === input.anomalyId);
      const target = a && getTarget(a.targetId);
      if (!a || !target) return reject("ANOMALY_NOT_FOUND", "Anomalie introuvable.");
      if (a.status === "resolved") return reject("ALREADY_RESOLVED", "Cette anomalie est déjà résolue.");
      const justification = (input.justification ?? "").trim();
      if (justification.length < 10) return reject("JUSTIFICATION_REQUIRED", "Une justification d'au moins 10 caractères est obligatoire.");
      if (input.decision === "accept" && !a.correction) return reject("NO_CORRECTION", "Aucune correction n'est proposée pour cette anomalie : elle peut seulement être reportée.");

      // Revalidation : données et anomalie doivent être identiques à celles qui ont été simulées.
      const s = toState(t);
      const fpNow = fingerprint(s, target, a.correction, input.input);
      const still = runRules(s, target).some((x) => x.id === a.id);
      if (fpNow !== input.fingerprint || !still) return reject("STALE_SIMULATION", "Les données ont changé depuis la simulation : relancez la simulation.", { expected: input.fingerprint, actual: fpNow });

      const original = target.compute(s);
      let simulated: Value | null = null;
      let undo: Undo | null = null;
      if (a.correction) {
        const copy = cloneState(s);
        const probe = applyCorrection(copy, a.correction, input.input);
        if (probe.ok) simulated = target.compute(copy);
        else if (input.decision === "accept") return reject(probe.code, probe.message);
      }
      if (input.decision === "accept" && a.correction) {
        const r = applyCorrection(s, a.correction, input.input); // modifie réellement la copie de travail
        if (!r.ok) return reject(r.code, r.message);
        undo = r.undo;
        undo.afterHash = hash(s, 16);
        a.status = "resolved";
      } else {
        a.status = "pending";
      }
      const decision: Decision = {
        id: randomUUID(), anomalyId: a.id, targetId: target.id, decision: input.decision, justification, actor, ts: nowIso(),
        originalValue: original, simulatedValue: simulated, correction: structuredClone(a.correction),
        input: input.input?.trim() || null, undo, fingerprint: fpNow,
      };
      a.updatedAt = decision.ts;
      t.decisions.push(decision);
      const newValue = target.compute(toState(t));
      if (undo) log(t, "correction.applied", actor, { decisionId: decision.id, kind: a.correction!.kind, correction: a.correction, input: decision.input, undo });
      log(t, input.decision === "accept" ? "decision.accepted" : "decision.deferred", actor, {
        decisionId: decision.id, anomalyId: a.id, targetId: target.id, justification, original, simulated, newValue,
      });
      return { ok: true, decision, newValue };
    });
  }

  /** Annule une correction acceptée à partir des informations d'annulation conservées. */
  async restore(decisionId: string, actor = "visitor"): Promise<{ ok: boolean; message: string }> {
    return this.store.mutate((t) => {
      const d = t.decisions.find((x) => x.id === decisionId);
      if (!d || d.decision !== "accept" || !d.undo) return { ok: false, message: "Décision non restaurable." };
      if (t.audit.some((e) => e.action === "correction.restored" && e.details.decisionId === decisionId)) return { ok: false, message: "Déjà restaurée." };
      const s = toState(t);
      if (d.undo.afterHash && hash(s, 16) !== d.undo.afterHash) {
        return { ok: false, message: "Les données ont changé depuis cette correction. Restauration refusée pour éviter d’écraser des modifications plus récentes." };
      }
      undoCorrection(s, d.undo);
      t.records = s.records;
      t.tours = s.tours;
      t.views = s.views;
      t.displayed = s.displayed;
      const a = t.anomalies.find((x) => x.id === d.anomalyId);
      if (a) {
        a.status = "open";
        a.updatedAt = nowIso();
      }
      log(t, "correction.restored", actor, { decisionId, anomalyId: d.anomalyId, kind: d.correction?.kind });
      return { ok: true, message: "Correction annulée : données restaurées." };
    });
  }

  /** Rejoue la démonstration : jeu de départ rétabli, historique conservé. */
  async reset(actor = "visitor") {
    const seed = buildSeed(await this.loadBase(), this.mode === "demo");
    await this.store.mutate((t) => {
      Object.assign(t, seed);
      t.anomalies = [];
      t.meta = { ...t.meta, seededAt: nowIso(), schemaVersion: SCHEMA_VERSION, mode: this.mode };
      log(t, "demo.reset", actor, { records: t.records.length });
    });
  }

  async history() {
    const t = await this.store.read();
    return { decisions: [...t.decisions].reverse(), audit: [...t.audit].reverse() };
  }
}
