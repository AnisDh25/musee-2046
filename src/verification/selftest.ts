import { mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { staticBase, type Base } from "./base";
import { buildSeed } from "./demo";
import { applyCorrection, undoCorrection } from "./engine/corrections";
import { RULES, runRules } from "./engine/rules";
import { cloneState, type State } from "./engine/state";
import { TARGETS, getTarget } from "./engine/targets";
import { VerificationService } from "./service";
import { FileStore } from "./store/file-store";
import type { Anomaly, Category, Mode } from "./types";

export type Check = { group: string; name: string; ok: boolean; ms: number; error?: string };
export type SelfTestReport = { ok: boolean; total: number; passed: number; failed: number; checks: Check[] };

class Assertion extends Error {}
const eq = (a: unknown, b: unknown, msg: string) => {
  if (JSON.stringify(a) !== JSON.stringify(b)) {
    const cut = (v: unknown) => (JSON.stringify(v) ?? "undefined").slice(0, 160);
    throw new Assertion(`${msg} — attendu ${cut(b)}, obtenu ${cut(a)}`);
  }
};
const truthy = (v: unknown, msg: string) => {
  if (!v) throw new Assertion(msg);
};

const DECADE = "achievements-2030-2039";
const ROOM = "room-sante";
const TOUR = "tour-hasards-heureux";
const VIEWS = "top-viewed";
const STAT = "stat-exhibits-total";
const YEARS = "home-years";

/** Valeur plausible pour chaque champ à saisir (pour tester toutes les corrections en lot). */
function sampleInput(c: NonNullable<Anomaly["correction"]>, rooms: string[]): string {
  const f = c.viewsKey ? "views" : (c.field ?? "");
  if (f === "views") return "150";
  if (f === "annee") return "2034";
  if (f === "type") return "permanente";
  if (f === "salle") return rooms[0];
  if (f === "id") return c.suggestion ?? "nouvel-id";
  if (f === "source") return "museum";
  if (f.endsWith(".ar")) return "نص مُصحَّح يدويًا";
  return "Texte corrigé par un humain.";
}

/** Suite d'auto-test : toujours exécutée sur un store temporaire, jamais sur les vraies données. */
export async function runSelfTest(loadBase: () => Promise<Base> = staticBase): Promise<SelfTestReport> {
  const dir = await mkdtemp(path.join(os.tmpdir(), "verif-selftest-"));
  const checks: Check[] = [];
  const base = await loadBase();
  const realState = (mode: Mode = "demo"): State => ({ ...buildSeed(base, false), mode });
  const demoState = (mode: Mode = "demo"): State => ({ ...buildSeed(base, true), mode });
  const detect = (s: State, id: string) => runRules(s, getTarget(id)!);
  const rulesOf = (s: State, id: string) => detect(s, id).map((a) => a.rule);
  const expectRule = (s: State, id: string, rule: string, sev?: string) => {
    const a = detect(s, id).find((x) => x.rule === rule);
    truthy(a, `règle « ${rule} » non déclenchée sur ${id}`);
    if (sev) eq(a!.severity, sev, `sévérité de ${rule}`);
    return a!;
  };
  let n = 0;
  const fresh = async (mode: Mode = "demo") => {
    const store = new FileStore(path.join(dir, `s${n++}.json`));
    const svc = new VerificationService(store, loadBase, mode);
    await svc.init();
    return { store, svc };
  };
  const pick = async (svc: VerificationService, target: string, rule: string) => {
    const list = await svc.validate(target);
    const a = list.find((x) => x.rule === rule);
    truthy(a, `anomalie « ${rule} » introuvable sur ${target}`);
    return a!;
  };
  const run = async (group: string, name: string, fn: () => Promise<void>) => {
    const t0 = performance.now();
    try {
      await fn();
      checks.push({ group, name, ok: true, ms: Math.round(performance.now() - t0) });
    } catch (e) {
      checks.push({ group, name, ok: false, ms: Math.round(performance.now() - t0), error: e instanceof Error ? e.message : String(e) });
    }
  };
  const J = JSON.stringify;

  try {
    // ═════ Données
    await run("données", "40 expositions, ids uniques, années 2006–2046, salles valides", async () => {
      eq(base.exhibits.length, 40, "expositions");
      eq(new Set(base.exhibits.map((e) => e.id)).size, 40, "ids uniques");
      truthy(base.exhibits.every((e) => e.annee >= 2006 && e.annee <= 2046 && base.rooms.includes(e.salle)), "année ou salle invalide");
    });
    await run("données", "valeurs de référence sans démo : 9 / 6 / 5 / « 40 »", async () => {
      const s = realState();
      eq([DECADE, ROOM, TOUR, STAT].map((id) => getTarget(id)!.compute(s)), [9, 6, 5, 40], "valeurs");
    });
    await run("données", "jeu de démo : 7 enregistrements étiquetés demo + tour/vues/compteur modifiés", async () => {
      const seed = buildSeed(base, true);
      eq(seed.records.filter((r) => r.source === "demo").length, 7, "enregistrements demo");
      eq(seed.records.length, 47, "total");
      eq(seed.tours.find((t) => t.slug === "hasards-heureux")!.etapes.length, 7, "étapes");
      eq(seed.displayed["stat.exhibits"], 39, "compteur périmé");
    });
    await run("données", "les 10 catégories d'anomalies ont au moins une règle", async () => {
      const cats = new Set<Category>(RULES.map((r) => r.category));
      eq([...cats].sort(), ["bilingual", "classification", "completeness", "drift", "outlier", "provenance", "referential", "temporal", "uniqueness", "validity"], "catégories");
    });

    // ═════ Stockage
    await run("stockage", "persistance : une nouvelle instance relit les données", async () => {
      const { store, svc } = await fresh();
      await svc.validate(DECADE);
      const t = await new FileStore((store as FileStore).file).read();
      eq(t.records.length, 47, "enregistrements relus");
      eq(t.anomalies.length, 3, "anomalies persistées");
    });
    await run("stockage", "historique append-only : toute modification est refusée", async () => {
      const { store } = await fresh();
      let blocked = false;
      try {
        await store.mutate((t) => { t.audit[0].action = "falsifié"; });
      } catch { blocked = true; }
      truthy(blocked, "la modification aurait dû échouer");
      let removed = false;
      try {
        await store.mutate((t) => { t.audit.pop(); });
      } catch { removed = true; }
      truthy(removed, "la suppression aurait dû échouer");
      eq((await store.read()).audit[0].action, "dataset.seeded", "historique altéré");
    });
    await run("stockage", "20 écritures concurrentes sérialisées sans perte", async () => {
      const { store } = await fresh();
      await Promise.all(Array.from({ length: 20 }, (_, i) => store.mutate((t) => void t.audit.push({ id: `c${i}`, ts: "", action: "x", actor: "t", details: {} }))));
      eq((await store.read()).audit.filter((e) => e.action === "x").length, 20, "entrées");
    });
    await run("stockage", "migration d'un ancien format : données remises à neuf, historique conservé", async () => {
      const file = path.join(dir, "legacy.json");
      await writeFile(file, JSON.stringify({ records: [{ id: "x" }], anomalies: [{ id: "old" }], decisions: [{ id: "d" }], audit: [{ id: "a1", ts: "", action: "dataset.seeded", actor: "system", details: {} }], meta: {} }));
      const svc = new VerificationService(new FileStore(file), loadBase);
      await svc.init();
      const t = await new FileStore(file).read();
      eq(t.records.length, 47, "enregistrements");
      eq(t.audit[0].id, "a1", "historique conservé");
      truthy(t.audit.some((e) => e.action === "store.migrated"), "migration non journalisée");
    });

    // ═════ Règles (une vérification positive par règle)
    await run("règles", "aucun faux positif sur les données réelles (hors constat « années d'histoire »)", async () => {
      const s = realState();
      const found = TARGETS.flatMap((t) => runRules(s, t).map((a) => `${t.id}:${a.rule}`));
      eq(found, [`${YEARS}:displayed-drift`], "anomalies sur données réelles");
      eq(detect(s, YEARS)[0].severity, "potential", "constat à juger par un humain");
    });
    await run("règles", "le contrôle global détecte les anomalies hors des filtres habituels", async () => {
      const s = realState();
      s.records[0].salle = "salle-inconnue";
      s.records[1].annee = 2050;
      expectRule(s, "dataset-integrity", "unknown-room", "confirmed");
      expectRule(s, "dataset-integrity", "invalid-year", "confirmed");
    });
    await run("règles", "déterminisme : même résultat quel que soit l'ordre des données", async () => {
      const s = demoState();
      const r = { ...s, records: [...s.records].reverse() };
      for (const t of TARGETS) eq(runRules(s, t), runRules(r, t), `cible ${t.id}`);
    });
    await run("règles", "pertinence : une cible ne reçoit que les règles qui la concernent", async () => {
      const s = demoState();
      for (const t of TARGETS) for (const a of runRules(s, t)) truthy(RULES.find((r) => r.id === a.rule)!.appliesTo.includes(t.kind), `${a.rule} appliquée à ${t.id}`);
    });
    await run("règles · 1 unicité", "doublon identique => confirmé ; quasi-doublon (démo) => potentiel", async () => {
      const s = realState();
      const src = s.records.find((r) => r.id === "organes-imprimes")!;
      s.records.push({ ...structuredClone(src), id: "organes-imprimes-copie", source: "demo" });
      const a = expectRule(s, DECADE, "duplicate-achievement", "confirmed");
      eq(a.correction?.recordId, "organes-imprimes-copie", "enregistrement à retirer");
      expectRule(demoState(), DECADE, "duplicate-achievement", "potential");
    });
    await run("règles · 2 complétude", "champ vide, texte provisoire, absence de tags", async () => {
      const s = realState();
      const r = s.records.find((x) => x.id === "organes-imprimes")!;
      r.inventeurs.ar = "  ";
      expectRule(s, DECADE, "missing-required-field", "confirmed");
      r.inventeurs.ar = "À compléter";
      expectRule(s, DECADE, "placeholder-text", "confirmed");
      r.tags = [];
      const a = expectRule(s, DECADE, "no-tags", "informational");
      eq(a.correction, null, "pas de correction");
    });
    await run("règles · 3 validité", "type invalide, année hors plage, id mal formé, vues invalides", async () => {
      const s = realState();
      (s.records.find((x) => x.id === "organes-imprimes")!.type as string) = "temporaire";
      expectRule(s, DECADE, "invalid-type", "confirmed");
      const sante = s.records.find((x) => x.salle === "sante")!;
      sante.annee = 2099;
      expectRule(s, ROOM, "invalid-year", "confirmed");
      sante.annee = 2012;
      s.records.find((x) => x.id === "organes-imprimes")!.id = "Organes Imprimés!";
      eq(expectRule(s, DECADE, "malformed-id", "confirmed").correction?.suggestion, "organes-imprimes", "suggestion");
      s.views["crispr"] = -3;
      expectRule(s, VIEWS, "invalid-views", "confirmed");
    });
    await run("règles · 4 temporalité", "drapeau « futur » incohérent ; année citée postérieure", async () => {
      const s = realState();
      const r = s.records.find((x) => x.id === "organes-imprimes")!;
      r.futur = !r.futur;
      const a = expectRule(s, DECADE, "future-flag-mismatch", "confirmed");
      eq(a.correction?.to, r.annee > 2026, "valeur proposée");
      r.futur = !r.futur;
      r.resume.fr += " Généralisé en 2046.";
      expectRule(s, DECADE, "text-cites-later-year", "potential");
    });
    await run("règles · 5 classification", "salle inconnue, variante de tag, tag/salle incohérents", async () => {
      expectRule(demoState(), DECADE, "unknown-room", "confirmed");
      expectRule(demoState(), ROOM, "tag-variant", "potential");
      const s = realState();
      const tagsOf = (room: string) => new Set(s.records.filter((r) => r.salle === room).flatMap((r) => r.tags));
      const own = tagsOf("sante");
      const other = s.rooms.find((room) => room !== "sante" && [...tagsOf(room)].filter((t) => !own.has(t)).length >= 2)!;
      const foreign = [...tagsOf(other)].filter((t) => !own.has(t)).slice(0, 2);
      s.records.find((r) => r.id === "organes-imprimes")!.tags = foreign;
      const a = expectRule(s, ROOM, "tag-room-mismatch", "potential");
      eq(a.correction?.to, other, "salle proposée");
    });
    await run("règles · 6 référentiel", "étape fantôme, étape répétée, visite vide, vues orphelines", async () => {
      expectRule(demoState(), TOUR, "dangling-step", "confirmed");
      expectRule(demoState(), TOUR, "duplicate-step", "confirmed");
      expectRule(demoState(), VIEWS, "orphan-views", "confirmed");
      const s = realState();
      s.tours.find((t) => t.slug === "hasards-heureux")!.etapes = [];
      eq(expectRule(s, TOUR, "empty-tour", "confirmed").correction, null, "pas de correction possible");
    });
    await run("règles · 7 bilinguisme", "titre non traduit ; années FR ≠ AR", async () => {
      expectRule(demoState(), ROOM, "untranslated-copy", "potential");
      const s = realState();
      const r = s.records.find((x) => x.id === "organes-imprimes")!;
      r.resume.fr = "Greffe réussie en 2031.";
      r.resume.ar = "نجحت الزراعة في 2032.";
      expectRule(s, DECADE, "year-mismatch-fr-ar", "potential");
      r.resume.ar = "نجحت الزراعة في ٢٠٣١.";
      truthy(!rulesOf(s, DECADE).includes("year-mismatch-fr-ar"), "chiffres arabes-indiens non normalisés");
    });
    await run("règles · 8 atypiques", "pic de vues (Tukey) ; compteur en baisse", async () => {
      expectRule(demoState(), VIEWS, "views-outlier", "potential");
      expectRule(demoState(), VIEWS, "views-decrease", "potential");
      const small = realState();
      small.views = { a: 1, b: 2, c: 3, d: 4000 };
      truthy(!rulesOf(small, VIEWS).includes("views-outlier"), "échantillon trop petit : pas de verdict");
    });
    await run("règles · 9 dérive", "compteur affiché ≠ valeur recalculée (confirmé / à juger)", async () => {
      expectRule(demoState(), STAT, "displayed-drift", "confirmed");
      const s = realState();
      s.displayed["home.years"] = 39;
      truthy(!rulesOf(s, YEARS).includes("displayed-drift"), "valeur identique : aucune dérive");
    });
    await run("règles · 10 provenance", "démo comptée en production ; source inconnue", async () => {
      const prod = demoState("production");
      eq(detect(prod, DECADE).filter((a) => a.rule === "demo-in-production").length, 3, "démos dans 2030–2039 en production");
      truthy(!rulesOf(demoState("demo"), DECADE).includes("demo-in-production"), "silencieux en mode démo");
      const s = realState();
      (s.records[0] as { source: string }).source = "inconnue";
      expectRule(s, TARGETS.find((t) => t.kind === "room" && t.params.room === s.records[0].salle) ? `room-${s.records[0].salle}` : ROOM, "unknown-source", "confirmed");
    });

    // ═════ Corrections : application + annulation exacte
    await run("corrections", "toutes les corrections de la démo : appliquer puis annuler = état identique", async () => {
      const s = demoState();
      let count = 0;
      for (const t of TARGETS) for (const a of runRules(s, t)) {
        if (!a.correction) continue;
        const copy = cloneState(s);
        const r = applyCorrection(copy, a.correction, a.correction.needsInput ? sampleInput(a.correction, s.rooms) : null);
        truthy(r.ok, `${a.rule}: ${r.ok ? "" : r.message}`);
        if (!r.ok) continue;
        truthy(J(copy) !== J(s), `${a.rule}: la correction n'a rien modifié`);
        undoCorrection(copy, r.undo);
        eq(J(copy.records), J(s.records), `${a.rule}: enregistrements non restaurés`);
        eq(J(copy.tours), J(s.tours), `${a.rule}: visites non restaurées`);
        eq(J(copy.views), J(s.views), `${a.rule}: vues non restaurées`);
        eq(J(copy.displayed), J(s.displayed), `${a.rule}: compteurs non restaurés`);
        count++;
      }
      truthy(count >= 14, `seulement ${count} corrections testées`);
    });
    await run("corrections", "saisie : obligatoire, validée (année, salle, type, vues, id)", async () => {
      const s = demoState();
      const c = (rule: string, t: string) => detect(s, t).find((a) => a.rule === rule)!.correction!;
      const ap = (cor: ReturnType<typeof c>, v: string | null) => applyCorrection(cloneState(s), cor, v);
      const unknownRoom = c("unknown-room", DECADE);
      eq((ap(unknownRoom, null) as { code: string }).code, "INPUT_REQUIRED", "saisie manquante");
      eq((ap(unknownRoom, "atlantide") as { code: string }).code, "INPUT_INVALID", "salle inexistante");
      truthy(ap(unknownRoom, "climat").ok, "salle valide");
      eq((ap(c("invalid-type", ROOM), "autre") as { code: string }).code, "INPUT_INVALID", "type hors liste");
      eq((ap(c("invalid-views", VIEWS), "-4") as { code: string }).code, "INPUT_INVALID", "vues négatives");
      eq((ap(c("missing-required-field", ROOM), "TODO") as { code: string }).code, "INPUT_INVALID", "texte provisoire refusé");
    });
    await run("corrections", "renommage d'id : propagé aux visites et aux vues, entièrement réversible", async () => {
      const s = realState();
      s.records.find((r) => r.id === "crispr")!.id = "CRISPR Cas9";
      s.tours.forEach((t) => (t.etapes = t.etapes.map((e) => (e === "crispr" ? "CRISPR Cas9" : e))));
      s.views["CRISPR Cas9"] = 200;
      const draft = RULES.find((r) => r.id === "malformed-id")!.detect(s, getTarget(ROOM)!, s.records.filter((r) => r.id === "CRISPR Cas9"))[0];
      truthy(draft?.correction, "règle malformed-id non déclenchée");
      const a = { correction: draft.correction };
      const before = cloneState(s);
      const r = applyCorrection(s, a.correction!, "crispr-cas9");
      truthy(r.ok, "renommage");
      if (!r.ok) return;
      truthy(s.tours.some((t) => t.etapes.includes("crispr-cas9")), "visite non mise à jour");
      eq(s.views["crispr-cas9"], 200, "vues non transférées");
      undoCorrection(s, r.undo);
      eq(J(s.records), J(before.records), "enregistrements");
      eq(J(s.tours), J(before.tours), "visites");
      eq(J(s.views), J(before.views), "vues");
    });
    await run("corrections", "étape périmée (la visite a changé) => refus sans modification", async () => {
      const s = demoState();
      const c = detect(s, TOUR).find((a) => a.rule === "dangling-step")!.correction!;
      s.tours.find((t) => t.slug === "hasards-heureux")!.etapes.shift();
      const before = J(s.tours);
      eq((applyCorrection(s, c) as { code: string }).code, "NOT_FOUND", "code");
      eq(J(s.tours), before, "visite modifiée malgré le refus");
    });

    // ═════ Inspection / simulation
    await run("inspection", "provenance lisible pour chaque type de cible", async () => {
      const { svc } = await fresh();
      eq((await svc.inspect(DECADE)).value, 12, "valeur 2030–2039");
      eq((await svc.inspect(ROOM)).sources.length, 11, "sources Santé");
      eq((await svc.inspect(TOUR)).sources.length, 7, "étapes");
      eq((await svc.inspect(VIEWS)).sources.length, 10, "vues");
      eq(((await svc.inspect(STAT)).sources[0] as { shown: number }).shown, 39, "valeur affichée");
    });
    await run("simulation", "aucune écriture + avant/après correct pour chaque scénario", async () => {
      const { store, svc } = await fresh();
      const before = J((await store.read()).records) + J((await store.read()).tours) + J((await store.read()).views);
      const dup = await svc.simulate((await pick(svc, DECADE, "duplicate-achievement")).id);
      eq([dup!.original, dup!.simulated, dup!.delta], [12, 11, -1], "doublon");
      const flag = await svc.simulate((await pick(svc, DECADE, "future-flag-mismatch")).id);
      eq([flag!.simulated, flag!.changesResult], [12, false], "drapeau : écart 0, expliqué");
      const step = await svc.simulate((await pick(svc, TOUR, "dangling-step")).id);
      eq([step!.original, step!.simulated], [7, 6], "étape fantôme");
      const drift = await svc.simulate((await pick(svc, STAT, "displayed-drift")).id);
      eq([drift!.original, drift!.simulated], [39, 40], "dérive");
      const needs = await svc.simulate((await pick(svc, ROOM, "missing-required-field")).id);
      eq(needs!.status, "needs_input", "saisie demandée");
      const out = await svc.simulate((await pick(svc, VIEWS, "views-outlier")).id, "150");
      eq(out!.changesResult, true, "le classement change");
      const t = await store.read();
      eq(J(t.records) + J(t.tours) + J(t.views), before, "données modifiées par la simulation");
    });
    await run("simulation", "empreinte stable pour des données identiques", async () => {
      const { svc } = await fresh();
      const a = await pick(svc, DECADE, "duplicate-achievement");
      eq((await svc.simulate(a.id))!.fingerprint, (await svc.simulate(a.id))!.fingerprint, "empreinte");
    });

    // ═════ Décisions
    await run("décision", "justification obligatoire ; refus journalisé ; rien de modifié", async () => {
      const { store, svc } = await fresh();
      const a = await pick(svc, DECADE, "duplicate-achievement");
      const s = (await svc.simulate(a.id))!;
      const r = await svc.decide({ anomalyId: a.id, decision: "accept", justification: "ok", fingerprint: s.fingerprint });
      truthy(!r.ok && r.code === "JUSTIFICATION_REQUIRED", "refus attendu");
      const t = await store.read();
      eq(t.records.length, 47, "rien supprimé");
      truthy(t.audit.some((e) => e.action === "decision.rejected"), "refus non journalisé");
    });
    await run("décision", "reporter : données intactes, anomalie en attente, décision enregistrée", async () => {
      const { store, svc } = await fresh();
      const a = await pick(svc, DECADE, "duplicate-achievement");
      const s = (await svc.simulate(a.id))!;
      const r = await svc.decide({ anomalyId: a.id, decision: "defer", justification: "À vérifier avec le conservateur", fingerprint: s.fingerprint });
      truthy(r.ok && r.newValue === 12, "valeur inchangée");
      const t = await store.read();
      eq(t.records.length, 47, "enregistrements");
      eq(t.anomalies.find((x) => x.id === a.id)!.status, "pending", "statut");
      eq(t.decisions.length, 1, "décisions");
    });
    await run("décision", "accepter (suppression) : 12 → 11, journal complet, 2e décision refusée", async () => {
      const { store, svc } = await fresh();
      const a = await pick(svc, DECADE, "duplicate-achievement");
      const s = (await svc.simulate(a.id))!;
      const r = await svc.decide({ anomalyId: a.id, decision: "accept", justification: "Doublon de saisie confirmé", fingerprint: s.fingerprint });
      truthy(r.ok && r.newValue === 11, "nouvelle valeur 11");
      const t = await store.read();
      eq(t.records.length, 46, "enregistrements");
      eq(t.decisions[0].undo!.records[0].id, "organes-imprimes-bis", "instantané");
      const actions = t.audit.map((e) => e.action);
      for (const need of ["dataset.seeded", "anomaly.detected", "validation.run", "simulation.run", "correction.applied", "decision.accepted"]) truthy(actions.includes(need), `journal sans « ${need} »`);
      const again = await svc.decide({ anomalyId: a.id, decision: "accept", justification: "Doublon de saisie confirmé", fingerprint: s.fingerprint });
      truthy(!again.ok && again.code === "ALREADY_RESOLVED", "refus attendu");
    });
    await run("décision", "simulation périmée : refus si les données ont changé", async () => {
      const { store, svc } = await fresh();
      const a = await pick(svc, DECADE, "duplicate-achievement");
      const s = (await svc.simulate(a.id))!;
      await store.mutate((t) => { t.records.find((x) => x.id === "organes-imprimes-bis")!.titre.fr = "Un tout autre titre"; });
      const r = await svc.decide({ anomalyId: a.id, decision: "accept", justification: "Doublon de saisie confirmé", fingerprint: s.fingerprint });
      truthy(!r.ok && r.code === "STALE_SIMULATION", "refus STALE_SIMULATION attendu");
      eq((await store.read()).records.length, 47, "rien supprimé");
    });
    await run("décision", "correction de champ (drapeau futur) : appliquée, anomalie résolue, effet nul expliqué", async () => {
      const { store, svc } = await fresh();
      const a = await pick(svc, DECADE, "future-flag-mismatch");
      const s = (await svc.simulate(a.id))!;
      truthy(s.changesResult === false, "effet nul attendu");
      const r = await svc.decide({ anomalyId: a.id, decision: "accept", justification: "Année 2037 : exposition imaginée", fingerprint: s.fingerprint });
      truthy(r.ok, "décision");
      eq((await store.read()).records.find((x) => x.id === "demo-drapeau-futur")!.futur, true, "drapeau corrigé");
      truthy(!(await svc.validate(DECADE)).some((x) => x.rule === "future-flag-mismatch"), "l'anomalie persiste après revalidation");
    });
    await run("décision", "saisie utilisateur : requise, validée, puis appliquée", async () => {
      const { store, svc } = await fresh();
      const a = await pick(svc, ROOM, "missing-required-field");
      const j = "Résumé fourni par le conservateur";
      const empty = (await svc.simulate(a.id))!;
      const none = await svc.decide({ anomalyId: a.id, decision: "accept", justification: j, fingerprint: empty.fingerprint });
      truthy(!none.ok && none.code === "INPUT_REQUIRED", "saisie requise");
      const invalid = (await svc.simulate(a.id, "TODO"))!;
      const bad = await svc.decide({ anomalyId: a.id, decision: "accept", justification: j, fingerprint: invalid.fingerprint, input: "TODO" });
      truthy(!bad.ok && bad.code === "INPUT_INVALID", "texte provisoire refusé");
      const valid = (await svc.simulate(a.id, "Un résumé rédigé par le conservateur."))!;
      const ok = await svc.decide({ anomalyId: a.id, decision: "accept", justification: j, fingerprint: valid.fingerprint, input: "Un résumé rédigé par le conservateur." });
      truthy(ok.ok, "décision");
      eq((await store.read()).records.find((x) => x.id === "demo-resume-vide")!.resume.fr, "Un résumé rédigé par le conservateur.", "valeur appliquée");
    });
    await run("décision", "visite : retrait d'étape 7 → 6 → 5 ; compteur périmé corrigé 39 → 40", async () => {
      const { svc } = await fresh();
      for (const rule of ["dangling-step", "duplicate-step"]) {
        const a = await pick(svc, TOUR, rule);
        const s = (await svc.simulate(a.id))!;
        truthy((await svc.decide({ anomalyId: a.id, decision: "accept", justification: "Étape invalide retirée", fingerprint: s.fingerprint })).ok, `décision ${rule}`);
      }
      eq((await svc.inspect(TOUR)).value, 5, "étapes restantes");
      const d = await pick(svc, STAT, "displayed-drift");
      const s = (await svc.simulate(d.id))!;
      truthy((await svc.decide({ anomalyId: d.id, decision: "accept", justification: "Compteur recalculé", fingerprint: s.fingerprint })).ok, "décision dérive");
      eq((await svc.inspect(STAT)).value, 40, "compteur");
    });
    await run("décision", "anomalie sans correction possible : acceptation refusée, report permis", async () => {
      const { store, svc } = await fresh();
      await store.mutate((t) => { t.tours.find((x) => x.slug === "hasards-heureux")!.etapes = []; });
      const a = await pick(svc, TOUR, "empty-tour");
      const s = (await svc.simulate(a.id))!;
      eq(s.status, "no_correction", "statut");
      const acc = await svc.decide({ anomalyId: a.id, decision: "accept", justification: "Impossible à corriger seul", fingerprint: s.fingerprint });
      truthy(!acc.ok && acc.code === "NO_CORRECTION", "refus attendu");
      truthy((await svc.decide({ anomalyId: a.id, decision: "defer", justification: "À traiter par l'équipe éditoriale", fingerprint: s.fingerprint })).ok, "report");
    });
    await run("décision", "validation idempotente : pas de doublon d'anomalies", async () => {
      const { store, svc } = await fresh();
      await svc.validate(ROOM);
      await svc.validate(ROOM);
      eq((await store.read()).anomalies.filter((a) => a.targetId === ROOM).length, 5, "anomalies Santé");
    });

    // ═════ Historique
    await run("historique", "annulation : retour à l'état initial, pas de double annulation", async () => {
      const { svc, store } = await fresh();
      const a = await pick(svc, DECADE, "duplicate-achievement");
      const s = (await svc.simulate(a.id))!;
      const d = await svc.decide({ anomalyId: a.id, decision: "accept", justification: "Doublon de saisie confirmé", fingerprint: s.fingerprint });
      if (!d.ok) throw new Assertion("décision refusée");
      truthy((await svc.restore(d.decision.id)).ok, "restauration");
      eq((await svc.inspect(DECADE)).value, 12, "valeur restaurée");
      truthy(!(await svc.restore(d.decision.id)).ok, "double restauration acceptée");
      truthy((await store.read()).audit.some((e) => e.action === "correction.restored"), "restauration non journalisée");
      truthy((await svc.validate(DECADE)).some((x) => x.rule === "duplicate-achievement"), "anomalie non rouverte");
    });
    await run("historique", "restauration de correction : visites, vues et compteurs affichés", async () => {
      const { svc, store } = await fresh();
      const before = await store.read();
      const scenarios = [
        { target: TOUR, rule: "dangling-step", field: "tours" as const },
        { target: VIEWS, rule: "orphan-views", field: "views" as const },
        { target: STAT, rule: "displayed-drift", field: "displayed" as const },
      ];
      for (const item of scenarios) {
        const a = await pick(svc, item.target, item.rule);
        const simulation = (await svc.simulate(a.id))!;
        const decision = await svc.decide({
          anomalyId: a.id, decision: "accept", justification: "Correction vérifiée et approuvée",
          fingerprint: simulation.fingerprint,
        });
        if (!decision.ok) throw new Assertion(`correction ${item.rule} refusée`);
        truthy((await svc.restore(decision.decision.id)).ok, `restauration ${item.rule}`);
      }
      const after = await store.read();
      eq(after.tours, before.tours, "visites restaurées");
      eq(after.views, before.views, "compteurs de vues restaurés");
      eq(after.displayed, before.displayed, "valeurs affichées restaurées");
    });
    await run("historique", "réinitialisation : jeu de départ rétabli, historique et décisions conservés", async () => {
      const { svc, store } = await fresh();
      const a = await pick(svc, DECADE, "duplicate-achievement");
      const s = (await svc.simulate(a.id))!;
      await svc.decide({ anomalyId: a.id, decision: "accept", justification: "Doublon de saisie confirmé", fingerprint: s.fingerprint });
      const before = (await store.read()).audit.length;
      await svc.reset();
      const t = await store.read();
      eq(t.records.length, 47, "enregistrements");
      truthy(t.audit.length > before, "historique conservé");
      eq(t.decisions.length, 1, "décisions conservées");
    });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }

  const passed = checks.filter((c) => c.ok).length;
  return { ok: passed === checks.length, total: checks.length, passed, failed: checks.length - passed, checks };
}
