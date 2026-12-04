import type { Anomaly, Category, Correction, Severity, WorkingRecord } from "../types";
import { hash, getPath, type State } from "./state";
import { LAST_REAL_YEAR, derived, type Target, type TargetKind } from "./targets";
import { jaccard, levenshteinRatio, normalize, quantile, slugify, tagKey, yearsIn } from "./text";

export const PLACEHOLDER = /(?<![\p{L}\p{N}])(todo|tbd|lorem|ipsum|xxx|a completer|à compléter)(?![\p{L}\p{N}])/iu;
const REQUIRED_FIELDS = ["titre.fr", "titre.ar", "resume.fr", "resume.ar", "inventeurs.fr", "inventeurs.ar"];
const ID_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const TYPES = ["permanente", "ephemere"];

export type Draft = {
  key: string;
  severity: Severity;
  recordIds: string[];
  correction: Correction | null;
  score: number;
  reasons: string[];
};

export type Rule = {
  id: string;
  category: Category;
  appliesTo: TargetKind[];
  detect(s: State, t: Target, scope: WorkingRecord[]): Draft[];
};

const REC: TargetKind[] = ["decade", "room"];
const str = (v: unknown) => (typeof v === "string" ? v : "");
const field = (r: WorkingRecord, p: string) => str(getPath(r, p));

export const RULES: Rule[] = [
  // ───────── 1 · Unicité
  {
    id: "duplicate-achievement",
    category: "uniqueness",
    appliesTo: REC,
    detect(_s, _t, scope) {
      const out: Draft[] = [];
      const pool = [...scope].sort((a, b) => a.id.localeCompare(b.id));
      for (let i = 0; i < pool.length; i++) {
        for (let j = i + 1; j < pool.length; j++) {
          const a = pool[i], b = pool[j];
          const ta = normalize(a.titre.fr), tb = normalize(b.titre.fr);
          const ia = normalize(a.inventeurs.fr), ib = normalize(b.inventeurs.fr);
          if (!ta || !tb) continue;
          const dy = Math.abs(a.annee - b.annee);
          const titleSim = levenshteinRatio(ta, tb);
          const invSim = jaccard(ia, ib);
          const exact = ta === tb && dy === 0 && ia === ib;
          const potential = titleSim >= 0.8 && dy <= 1 && invSim >= 0.5;
          if (!exact && !potential) continue;
          // Quel enregistrement retirer ? Priorité à la donnée de démo, sinon l'id le plus grand.
          const removeId = a.source !== b.source ? (a.source === "demo" ? a.id : b.id) : b.id;
          const keepId = removeId === a.id ? b.id : a.id;
          out.push({
            key: `${a.id}|${b.id}`,
            severity: exact ? "confirmed" : "potential",
            recordIds: [a.id, b.id],
            score: Math.round((0.5 * titleSim + 0.3 * invSim + 0.2 * (dy === 0 ? 1 : 0.5)) * 100) / 100,
            correction: { kind: "delete_record", recordId: removeId, description: `Retirer l'enregistrement « ${removeId} » (conserver « ${keepId} »).` },
            reasons: [
              exact ? "Titre, année et inventeurs identiques après normalisation." : `Titres très proches (similarité ${Math.round(titleSim * 100)} %).`,
              dy === 0 ? `Même année (${a.annee}).` : `Années voisines (${a.annee} / ${b.annee}).`,
              `Inventeurs communs à ${Math.round(invSim * 100)} %.`,
              `Identifiants différents : ${a.id} ≠ ${b.id}.`,
            ],
          });
        }
      }
      return out;
    },
  },

  // ───────── 2 · Complétude
  {
    id: "missing-required-field",
    category: "completeness",
    appliesTo: REC,
    detect: (_s, _t, scope) =>
      scope.flatMap((r) =>
        REQUIRED_FIELDS.filter((f) => !field(r, f).trim()).map((f): Draft => ({
          key: `${r.id}|${f}`, severity: "confirmed", recordIds: [r.id], score: 1,
          reasons: [`Le champ obligatoire « ${f} » est vide.`],
          correction: { kind: "needs_input", recordId: r.id, field: f, from: field(r, f), needsInput: true, description: `Renseigner « ${f} » pour « ${r.id} ».` },
        })),
      ),
  },
  {
    id: "placeholder-text",
    category: "completeness",
    appliesTo: REC,
    detect: (_s, _t, scope) =>
      scope.flatMap((r) =>
        REQUIRED_FIELDS.filter((f) => PLACEHOLDER.test(field(r, f))).map((f): Draft => ({
          key: `${r.id}|${f}`, severity: "confirmed", recordIds: [r.id], score: 1,
          reasons: [`Le champ « ${f} » contient un texte provisoire (« ${field(r, f)} »).`],
          correction: { kind: "needs_input", recordId: r.id, field: f, from: field(r, f), needsInput: true, description: `Remplacer le texte provisoire de « ${f} ».` },
        })),
      ),
  },
  {
    id: "no-tags",
    category: "completeness",
    appliesTo: REC,
    detect: (_s, _t, scope) =>
      scope.filter((r) => !r.tags?.length).map((r): Draft => ({
        key: r.id, severity: "informational", recordIds: [r.id], score: 0.3, correction: null,
        reasons: ["Aucun tag : l'exposition échappe aux recherches par thème (sans effet sur le résultat)."],
      })),
  },

  // ───────── 3 · Validité des valeurs
  {
    id: "invalid-type",
    category: "validity",
    appliesTo: REC,
    detect: (_s, _t, scope) =>
      scope.filter((r) => !TYPES.includes(r.type)).map((r): Draft => ({
        key: r.id, severity: "confirmed", recordIds: [r.id], score: 1,
        reasons: [`Type « ${String(r.type)} » invalide ; valeurs admises : ${TYPES.join(", ")}.`],
        correction: { kind: "needs_input", recordId: r.id, field: "type", from: r.type, needsInput: true, options: TYPES, description: `Choisir le type de « ${r.id} ».` },
      })),
  },
  {
    id: "invalid-year",
    category: "validity",
    appliesTo: ["room"],
    detect: (_s, _t, scope) =>
      scope.filter((r) => !Number.isInteger(r.annee) || r.annee < 2006 || r.annee > 2046).map((r): Draft => ({
        key: r.id, severity: "confirmed", recordIds: [r.id], score: 1,
        reasons: [`Année « ${String(r.annee)} » hors de la période 2006–2046 ou non entière.`],
        correction: { kind: "needs_input", recordId: r.id, field: "annee", from: r.annee, needsInput: true, description: `Saisir l'année correcte de « ${r.id} ».` },
      })),
  },
  {
    id: "malformed-id",
    category: "validity",
    appliesTo: REC,
    detect: (_s, _t, scope) =>
      scope.filter((r) => !ID_RE.test(r.id)).map((r): Draft => ({
        key: r.id, severity: "confirmed", recordIds: [r.id], score: 1,
        reasons: [`Identifiant « ${r.id} » non conforme (minuscules, chiffres et tirets).`],
        correction: { kind: "needs_input", recordId: r.id, field: "id", from: r.id, needsInput: true, suggestion: slugify(r.id), description: `Renommer « ${r.id} » (suggestion : ${slugify(r.id)}).` },
      })),
  },
  {
    id: "invalid-views",
    category: "validity",
    appliesTo: ["views"],
    detect: (s) =>
      Object.entries(s.views).filter(([, v]) => !Number.isInteger(v) || v < 0).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]): Draft => ({
        key: k, severity: "confirmed", recordIds: [k], score: 1,
        reasons: [`Compteur de vues invalide (${String(v)}) : un nombre de vues est un entier positif ou nul.`],
        correction: { kind: "needs_input", viewsKey: k, field: "views", from: v, needsInput: true, description: `Saisir le nombre de vues correct de « ${k} ».` },
      })),
  },

  // ───────── 4 · Cohérence temporelle
  {
    id: "future-flag-mismatch",
    category: "temporal",
    appliesTo: REC,
    detect: (_s, _t, scope) =>
      scope.filter((r) => Number.isInteger(r.annee) && r.futur !== r.annee > LAST_REAL_YEAR).map((r): Draft => ({
        key: r.id, severity: "confirmed", recordIds: [r.id], score: 1,
        reasons: [`Année ${r.annee} ${r.annee > LAST_REAL_YEAR ? "postérieure" : "antérieure ou égale"} à ${LAST_REAL_YEAR}, mais futur = ${r.futur}.`],
        correction: { kind: "fix_field", recordId: r.id, field: "futur", from: r.futur, to: r.annee > LAST_REAL_YEAR, description: `Passer « futur » de ${r.futur} à ${r.annee > LAST_REAL_YEAR} pour « ${r.id} ».` },
      })),
  },
  {
    id: "text-cites-later-year",
    category: "temporal",
    appliesTo: REC,
    detect: (_s, _t, scope) =>
      scope.flatMap((r) => {
        const later = yearsIn(r.resume.fr).filter((y) => y > r.annee);
        return later.length
          ? [{
              key: r.id, severity: "potential" as const, recordIds: [r.id], score: 0.6,
              reasons: [`Le résumé cite ${later.join(", ")}, postérieur à l'année de l'exposition (${r.annee}).`],
              correction: { kind: "needs_input" as const, recordId: r.id, field: "resume.fr", from: r.resume.fr, needsInput: true, description: `Vérifier et corriger le résumé de « ${r.id} » ou son année.` },
            }]
          : [];
      }),
  },

  // ───────── 5 · Classification
  {
    id: "unknown-room",
    category: "classification",
    appliesTo: ["decade", "room"],
    detect: (s, _t, scope) =>
      scope.filter((r) => !s.rooms.includes(r.salle)).map((r): Draft => ({
        key: r.id, severity: "confirmed", recordIds: [r.id], score: 1,
        reasons: [`La salle « ${r.salle} » n'existe pas. Salles valides : ${s.rooms.join(", ")}.`],
        correction: { kind: "reclassify", recordId: r.id, field: "salle", from: r.salle, needsInput: true, options: s.rooms, description: `Choisir la salle de « ${r.id} ».` },
      })),
  },
  {
    id: "tag-variant",
    category: "classification",
    appliesTo: REC,
    detect(s, _t, scope) {
      const spellings = new Map<string, Map<string, number>>();
      for (const r of s.records) for (const tag of r.tags ?? []) {
        const k = tagKey(tag);
        const m = spellings.get(k) ?? new Map<string, number>();
        m.set(tag, (m.get(tag) ?? 0) + 1);
        spellings.set(k, m);
      }
      const canon = new Map<string, string>();
      for (const [k, m] of spellings) if (m.size > 1) canon.set(k, [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0][0]);
      return scope.flatMap((r) => {
        const bad = (r.tags ?? []).filter((t) => canon.has(tagKey(t)) && canon.get(tagKey(t)) !== t);
        if (!bad.length) return [];
        const to = [...new Set((r.tags ?? []).map((t) => canon.get(tagKey(t)) ?? t))];
        return [{
          key: r.id, severity: "potential" as const, recordIds: [r.id], score: 0.7,
          reasons: bad.map((t) => `Le tag « ${t} » est une variante de « ${canon.get(tagKey(t))} ».`),
          correction: { kind: "reclassify" as const, recordId: r.id, field: "tags", from: r.tags, to, description: `Unifier les tags de « ${r.id} » : ${to.join(", ")}.` },
        }];
      });
    },
  },
  {
    id: "tag-room-mismatch",
    category: "classification",
    appliesTo: REC,
    detect(s, _t, scope) {
      const rooms = new Map<string, Map<string, number>>();
      for (const r of s.records) {
        const m = rooms.get(r.salle) ?? new Map<string, number>();
        for (const tag of new Set(r.tags ?? [])) m.set(tag, (m.get(tag) ?? 0) + 1);
        rooms.set(r.salle, m);
      }
      return scope.flatMap((r) => {
        const tags = [...new Set(r.tags ?? [])];
        if (tags.length < 2 || !s.rooms.includes(r.salle)) return [];
        const overlap = (room: string) => tags.filter((t) => (rooms.get(room)?.get(t) ?? 0) - (room === r.salle ? 1 : 0) > 0).length;
        if (overlap(r.salle) > 0) return [];
        const best = s.rooms.filter((x) => x !== r.salle).map((x) => [x, overlap(x)] as const).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
        if (!best || best[1] < 2) return [];
        return [{
          key: r.id, severity: "potential" as const, recordIds: [r.id], score: 0.5,
          reasons: [`Aucun tag partagé avec la salle « ${r.salle} », mais ${best[1]} tags partagés avec « ${best[0]} ».`],
          correction: { kind: "reclassify" as const, recordId: r.id, field: "salle", from: r.salle, to: best[0], description: `Déplacer « ${r.id} » vers la salle « ${best[0]} ».` },
        }];
      });
    },
  },

  // ───────── 6 · Intégrité référentielle
  {
    id: "dangling-step",
    category: "referential",
    appliesTo: ["tour"],
    detect(s, t) {
      const tour = s.tours.find((x) => x.slug === t.params.tour);
      const ids = new Set(s.records.map((r) => r.id));
      return (tour?.etapes ?? []).flatMap((id, i): Draft[] =>
        ids.has(id) ? [] : [{
          key: `${i}|${id}`, severity: "confirmed", recordIds: [id], score: 1,
          reasons: [`L'étape ${i + 1} pointe vers « ${id} », qui n'existe pas.`],
          correction: { kind: "remove_reference", tourSlug: tour!.slug, stepIndex: i, stepId: id, description: `Retirer l'étape ${i + 1} (« ${id} ») de la visite.` },
        }],
      );
    },
  },
  {
    id: "duplicate-step",
    category: "referential",
    appliesTo: ["tour"],
    detect(s, t) {
      const tour = s.tours.find((x) => x.slug === t.params.tour);
      return (tour?.etapes ?? []).flatMap((id, i): Draft[] =>
        tour!.etapes.indexOf(id) === i ? [] : [{
          key: `${i}|${id}`, severity: "confirmed", recordIds: [id], score: 1,
          reasons: [`« ${id} » apparaît déjà à l'étape ${tour!.etapes.indexOf(id) + 1}.`],
          correction: { kind: "remove_reference", tourSlug: tour!.slug, stepIndex: i, stepId: id, description: `Retirer la répétition de « ${id} » (étape ${i + 1}).` },
        }],
      );
    },
  },
  {
    id: "empty-tour",
    category: "referential",
    appliesTo: ["tour"],
    detect(s, t) {
      const tour = s.tours.find((x) => x.slug === t.params.tour);
      return tour && tour.etapes.length === 0
        ? [{ key: tour.slug, severity: "confirmed", recordIds: [], score: 1, correction: null, reasons: ["La visite ne contient aucune étape."] }]
        : [];
    },
  },
  {
    id: "orphan-views",
    category: "referential",
    appliesTo: ["views"],
    detect(s) {
      const ids = new Set(s.records.map((r) => r.id));
      return Object.keys(s.views).filter((k) => !ids.has(k)).sort().map((k): Draft => ({
        key: k, severity: "confirmed", recordIds: [k], score: 1,
        reasons: [`${s.views[k]} vues sont comptées pour « ${k} », qui n'existe pas.`],
        correction: { kind: "remove_reference", viewsKey: k, description: `Supprimer le compteur orphelin « ${k} ».` },
      }));
    },
  },

  // ───────── 7 · Cohérence bilingue
  {
    id: "untranslated-copy",
    category: "bilingual",
    appliesTo: REC,
    detect: (_s, _t, scope) =>
      scope.flatMap((r) =>
        (["titre", "resume"] as const).flatMap((f): Draft[] => {
          const fr = r[f].fr.trim();
          return fr && fr === r[f].ar.trim()
            ? [{
                key: `${r.id}|${f}`, severity: "potential", recordIds: [r.id], score: 0.6,
                reasons: [`Le champ « ${f} » est identique en français et en arabe : probablement non traduit.`],
                correction: { kind: "needs_input", recordId: r.id, field: `${f}.ar`, from: r[f].ar, needsInput: true, description: `Saisir la traduction arabe de « ${f} » pour « ${r.id} ».` },
              }]
            : [];
        }),
      ),
  },
  {
    id: "year-mismatch-fr-ar",
    category: "bilingual",
    appliesTo: REC,
    detect: (_s, _t, scope) =>
      scope.flatMap((r): Draft[] => {
        if (!r.resume.fr.trim() || !r.resume.ar.trim()) return [];
        const a = yearsIn(r.resume.fr).join(","), b = yearsIn(r.resume.ar).join(",");
        return a !== b
          ? [{
              key: r.id, severity: "potential", recordIds: [r.id], score: 0.6,
              reasons: [`Années citées différentes : français [${a || "—"}] / arabe [${b || "—"}].`],
              correction: { kind: "needs_input", recordId: r.id, field: "resume.ar", from: r.resume.ar, needsInput: true, description: `Aligner le résumé arabe de « ${r.id} » sur le français.` },
            }]
          : [];
      }),
  },

  // ───────── 8 · Valeurs atypiques
  {
    id: "views-outlier",
    category: "outlier",
    appliesTo: ["views"],
    detect(s) {
      const valid = Object.entries(s.views).filter(([, v]) => Number.isInteger(v) && v >= 0);
      const sorted = valid.map(([, v]) => v).sort((a, b) => a - b);
      if (sorted.length < 8) return [];
      const q1 = quantile(sorted, 0.25), q3 = quantile(sorted, 0.75), iqr = q3 - q1;
      if (iqr <= 0) return [];
      const fence = q3 + 3 * iqr; // « far out » de Tukey
      return valid.filter(([, v]) => v > fence).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]): Draft => ({
        key: k, severity: "potential", recordIds: [k], score: 0.7,
        reasons: [`${v} vues, très au-dessus de la limite statistique (${Math.round(fence)}) ; médiane ≈ ${Math.round(quantile(sorted, 0.5))}.`],
        correction: { kind: "needs_input", viewsKey: k, field: "views", from: v, needsInput: true, description: `Vérifier et saisir le nombre de vues correct de « ${k} ».` },
      }));
    },
  },
  {
    id: "views-decrease",
    category: "outlier",
    appliesTo: ["views"],
    detect: (s) =>
      Object.entries(s.views)
        .filter(([k, v]) => Number.isInteger(v) && v >= 0 && Number.isInteger(s.viewsPrev[k]) && v < s.viewsPrev[k])
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([k, v]): Draft => ({
          key: k, severity: "potential", recordIds: [k], score: 0.6,
          reasons: [`Le compteur est passé de ${s.viewsPrev[k]} à ${v} : un compteur de vues ne devrait jamais diminuer.`],
          correction: { kind: "needs_input", viewsKey: k, field: "views", from: v, needsInput: true, description: `Saisir le nombre de vues correct de « ${k} » (relevé précédent : ${s.viewsPrev[k]}).` },
        })),
  },

  // ───────── 9 · Dérive des valeurs affichées
  {
    id: "displayed-drift",
    category: "drift",
    appliesTo: ["displayed"],
    detect(s, t) {
      const key = t.params.key!;
      const shown = s.displayed[key];
      const truth = derived(key, s);
      if (shown === undefined || truth === undefined || shown === truth) return [];
      // « Années d'histoire » peut être une durée voulue du musée (2006–2046) plutôt qu'un calcul : à juger par un humain.
      const spanKey = key === "home.years";
      return [{
        key, severity: spanKey ? "potential" : "confirmed", recordIds: [], score: spanKey ? 0.6 : 1,
        reasons: [
          `Valeur affichée : ${shown}. Valeur recalculée depuis les données : ${truth}.`,
          ...(spanKey ? ["Peut être voulu : le musée est défini comme couvrant 2006–2046, même si aucune exposition n'est datée de 2046."] : []),
        ],
        correction: { kind: "fix_field", displayedKey: key, from: shown, to: truth, description: `Remplacer la valeur affichée ${shown} par la valeur recalculée ${truth}.` },
      }];
    },
  },

  // ───────── 10 · Provenance
  {
    id: "demo-in-production",
    category: "provenance",
    appliesTo: REC,
    detect: (s, _t, scope) =>
      s.mode !== "production" ? [] : scope.filter((r) => r.source === "demo").map((r): Draft => ({
        key: r.id, severity: "confirmed", recordIds: [r.id], score: 1,
        reasons: ["Un enregistrement de démonstration est compté dans un résultat de production."],
        correction: { kind: "delete_record", recordId: r.id, description: `Exclure « ${r.id} » (donnée de démonstration).` },
      })),
  },
  {
    id: "unknown-source",
    category: "provenance",
    appliesTo: REC,
    detect: (_s, _t, scope) =>
      scope.filter((r) => r.source !== "museum" && r.source !== "demo").map((r): Draft => ({
        key: r.id, severity: "confirmed", recordIds: [r.id], score: 1,
        reasons: [`Source « ${String(r.source)} » absente ou inconnue : l'origine de l'enregistrement n'est pas traçable.`],
        correction: { kind: "needs_input", recordId: r.id, field: "source", from: r.source, needsInput: true, options: ["museum", "demo"], description: `Indiquer la source de « ${r.id} ».` },
      })),
  },
];

/** Exécute toutes les règles applicables à une cible. Déterministe : mêmes données => mêmes anomalies, même ordre. */
export function runRules(s: State, t: Target, now = "1970-01-01T00:00:00.000Z"): Anomaly[] {
  const scope = t.scope(s);
  const out: Anomaly[] = [];
  for (const rule of RULES) {
    if (!rule.appliesTo.includes(t.kind)) continue;
    for (const d of rule.detect(s, t, scope)) {
      out.push({
        id: hash([rule.id, t.id, d.key]),
        rule: rule.id, category: rule.category, severity: d.severity, targetId: t.id,
        recordIds: d.recordIds, correction: d.correction, score: d.score, reasons: d.reasons,
        status: "open", detectedAt: now, updatedAt: now,
      });
    }
  }
  return out.sort((a, b) => a.id.localeCompare(b.id));
}
