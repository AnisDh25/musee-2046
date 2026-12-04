import type { T } from "../../data/museum";
import { inRange } from "./range";
import type { State } from "./state";
import type { Value, WorkingRecord } from "../types";

export type TargetKind = "decade" | "room" | "tour" | "views" | "displayed";

export type Target = {
  id: string;
  kind: TargetKind;
  label: T;
  rule: T;
  params: { from?: number; to?: number; room?: string; tour?: string; key?: string };
  compute(s: State): Value;
  /** Enregistrements qui alimentent ce résultat. */
  scope(s: State): WorkingRecord[];
  /** Données sérialisables dont dépend le résultat (empreinte anti-simulation périmée). */
  scopeData(s: State): unknown;
};

const byId = (a: { id: string }, b: { id: string }) => a.id.localeCompare(b.id);
export const LAST_REAL_YEAR = 2026;

/** Valeur « officielle » que doit afficher un compteur, recalculée depuis les données du musée. */
export function derived(key: string, s: State): Value | undefined {
  const real = s.records.filter((r) => r.source === "museum");
  if (key === "stat.exhibits") return real.length;
  if (key === "home.years") return real.length ? Math.max(...real.map((r) => r.annee)) - Math.min(...real.map((r) => r.annee)) : undefined;
  return undefined;
}

const validViews = (s: State) => Object.entries(s.views).filter(([, v]) => Number.isInteger(v) && v >= 0);

const decade = (from: number, to: number): Target => ({
  id: `achievements-${from}-${to}`,
  kind: "decade",
  label: { fr: `Réussites recensées entre ${from} et ${to}`, ar: `الإنجازات المسجّلة بين ${from} و${to}` },
  rule: {
    fr: `On compte toutes les expositions dont l'année est comprise entre ${from} et ${to} inclus (1 enregistrement = 1 réussite).`,
    ar: `نحسب كل المعروضات التي تقع سنتها بين ${from} و${to} (سجل واحد = إنجاز واحد).`,
  },
  params: { from, to },
  compute: (s) => s.records.filter((r) => inRange(r, from, to)).length,
  scope: (s) => s.records.filter((r) => inRange(r, from, to)).sort(byId),
  scopeData(s) { return this.scope(s); },
});

const room = (slug: string, fr: string, ar: string): Target => ({
  id: `room-${slug}`,
  kind: "room",
  label: { fr: `Expositions de la salle « ${fr} »`, ar: `معروضات قاعة «${ar}»` },
  rule: { fr: `On compte les expositions dont la salle est « ${slug} ».`, ar: `نحسب المعروضات التي قاعتها «${slug}».` },
  params: { room: slug },
  compute: (s) => s.records.filter((r) => r.salle === slug).length,
  scope: (s) => s.records.filter((r) => r.salle === slug).sort(byId),
  scopeData(s) { return this.scope(s); },
});

const tour = (slug: string): Target => ({
  id: `tour-${slug}`,
  kind: "tour",
  label: { fr: `Nombre d'étapes de la visite « ${slug} »`, ar: `عدد محطات الجولة «${slug}»` },
  rule: { fr: "On compte les étapes listées dans la visite guidée.", ar: "نحسب المحطات المدرجة في الجولة." },
  params: { tour: slug },
  compute: (s) => s.tours.find((t) => t.slug === slug)?.etapes.length ?? 0,
  scope: () => [],
  scopeData: (s) => [s.tours.find((t) => t.slug === slug), s.records.map((r) => r.id).sort()],
});

const topViewed = (n = 3): Target => ({
  id: "top-viewed",
  kind: "views",
  label: { fr: `Les ${n} expositions les plus vues`, ar: `أكثر ${n} معروضات مشاهدة` },
  rule: { fr: `Classement décroissant des compteurs de vues ; les ${n} premiers sont affichés.`, ar: `ترتيب تنازلي لعدّادات المشاهدة؛ تُعرض أول ${n}.` },
  params: {},
  compute: (s) => validViews(s).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, n).map(([k]) => k).join(" > "),
  scope: () => [],
  scopeData: (s) => [s.views, s.viewsPrev, s.records.map((r) => r.id).sort()],
});

const displayedTarget = (key: string, fr: string, ar: string): Target => ({
  id: key === "stat.exhibits" ? "stat-exhibits-total" : "home-years",
  kind: "displayed",
  label: { fr, ar },
  rule: {
    fr: "Valeur affichée sur le site, comparée à la valeur recalculée depuis les enregistrements du musée.",
    ar: "القيمة المعروضة في الموقع مقارنةً بالقيمة المُعاد حسابها من سجلات المتحف.",
  },
  params: { key },
  compute: (s) => s.displayed[key] ?? "—",
  scope: () => [],
  scopeData: (s) => [s.displayed[key], s.records.filter((r) => r.source === "museum").map((r) => [r.id, r.annee]).sort()],
});

const datasetIntegrity: Target = {
  id: "dataset-integrity",
  kind: "room",
  label: { fr: "Tous les enregistrements du musée", ar: "جميع سجلات المتحف" },
  rule: {
    fr: "Contrôle global : vérifie chaque exposition, quelle que soit son année ou sa salle. À utiliser en premier pour un contrôle complet.",
    ar: "فحص شامل: يتحقق من كل معروض بغض النظر عن السنة أو القاعة. ابدأ به لإجراء فحص كامل.",
  },
  params: {},
  compute: (s) => s.records.length,
  scope: (s) => [...s.records].sort(byId),
  scopeData(s) { return this.scope(s); },
};

export const TARGETS: Target[] = [
  datasetIntegrity,
  decade(2030, 2039),
  room("sante", "Santé & Vivant", "الصحة والحياة"),
  tour("hasards-heureux"),
  topViewed(3),
  displayedTarget("stat.exhibits", "Nombre total d'expositions affiché", "العدد الإجمالي للمعروضات المعروض"),
  displayedTarget("home.years", "« Années d'histoire » affiché sur l'accueil", "«سنوات التاريخ» المعروضة في الصفحة الرئيسية"),
];

export const getTarget = (id: string) => TARGETS.find((t) => t.id === id);
export const DEFAULT_TARGET = TARGETS[0].id;
