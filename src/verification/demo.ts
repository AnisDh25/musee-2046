import type { Exhibit } from "../data/museum";
import type { Base } from "./base";
import type { Tables, WorkingRecord, WorkingTour } from "./types";

const mk = (p: Partial<Exhibit> & Pick<Exhibit, "id" | "salle" | "annee">, fr: [string, string, string], ar: [string, string, string]): Exhibit => ({
  titre: { fr: fr[0], ar: ar[0] },
  resume: { fr: fr[1], ar: ar[1] },
  histoire: { fr: "Enregistrement ajouté volontairement pour la démonstration.", ar: "سجل مضاف عمدًا للعرض." },
  impact: { fr: "Sans objet (donnée de démonstration).", ar: "لا ينطبق (بيانات تجريبية)." },
  inventeurs: { fr: fr[2], ar: ar[2] },
  type: "permanente",
  futur: p.annee > 2026,
  tags: ["demo"],
  ...p,
});

/**
 * Jeu de démonstration : une anomalie volontaire par scénario, toutes étiquetées `source: "demo"`.
 * Rien n'est caché : ces enregistrements apparaissent comme tels dans l'interface.
 */
export const DEMO_RECORDS: Exhibit[] = [
  // 1 · Unicité — quasi-doublon de « organes-imprimes » (cibles : 2030–2039 et salle Santé)
  mk({ id: "organes-imprimes-bis", salle: "sante", annee: 2034, tags: ["rein", "bio-impression"] },
    ["Le premier rein bio-imprimé en 3D", "Saisie en double de l'exposition sur le rein imprimé.", "Consortium BioPrint"],
    ["أول كلية مطبوعة حيويًا بتقنية ثلاثية الأبعاد", "إدخال مكرر لمعروض الكلية المطبوعة.", "تحالف BioPrint"]),
  // 4 · Temporalité — drapeau « futur » faux (2037 > 2026 mais futur=false) (cible : 2030–2039)
  mk({ id: "demo-drapeau-futur", salle: "climat", annee: 2037, futur: false },
    ["Barrière de corail restaurée", "Un récif entier est reconstitué.", "Équipe Récif"],
    ["حاجز مرجاني مُستعاد", "إعادة تكوين شعاب كاملة.", "فريق الشعاب"]),
  // 5 · Classification — salle inexistante (cible : 2030–2039)
  mk({ id: "demo-salle-inconnue", salle: "salle-inconnue", annee: 2033 },
    ["Atlas des vents solaires", "Cartographie complète du vent solaire.", "Observatoire Hélios"],
    ["أطلس الرياح الشمسية", "رسم خريطة كاملة للرياح الشمسية.", "مرصد هيليوس"]),
  // 2 · Complétude — résumé FR vide (cible : salle Santé)
  mk({ id: "demo-resume-vide", salle: "sante", annee: 2012 },
    ["Banque de sang universelle", "", "Réseau Hémo"],
    ["بنك الدم الشامل", "شبكة موحدة لتبادل الدم.", "شبكة هيمو"]),
  // 3 · Validité — type invalide (cible : salle Santé)
  mk({ id: "demo-type-invalide", salle: "sante", annee: 2013, type: "temporaire" as unknown as Exhibit["type"] },
    ["Cabine de dépistage mobile", "Une cabine qui dépiste en dix minutes.", "Atelier Dépist"],
    ["كابينة فحص متنقلة", "كابينة تفحص خلال عشر دقائق.", "ورشة الفحص"]),
  // 7 · Bilinguisme — titre arabe = titre français (cible : salle Santé)
  mk({ id: "demo-titre-non-traduit", salle: "sante", annee: 2015 },
    ["Dossier médical partagé", "Un dossier unique et sécurisé pour chaque patient.", "Collectif Dossier"],
    ["Dossier médical partagé", "ملف واحد وآمن لكل مريض.", "مجموعة الملف"]),
  // 5 · Classification — variante de tag « bio impression » vs « bio-impression » (cible : salle Santé)
  mk({ id: "demo-tag-variante", salle: "sante", annee: 2014, tags: ["bio impression", "santé"] },
    ["Peau imprimée pour les grands brûlés", "Une peau de synthèse imprimée couche par couche.", "Labo Derma"],
    ["جلد مطبوع للمصابين بحروق", "جلد صناعي مطبوع طبقة طبقة.", "مختبر الجلد"]),
];

const hashN = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 100003, 7);

export type Seed = Pick<Tables, "records" | "tours" | "views" | "viewsPrev" | "displayed" | "rooms">;

export function buildSeed(base: Base, withDemo = true): Seed {
  const records: WorkingRecord[] = [
    ...base.exhibits.map((e) => ({ ...structuredClone(e), source: "museum" as const })),
    ...(withDemo ? DEMO_RECORDS.map((e) => ({ ...structuredClone(e), source: "demo" as const })) : []),
  ];
  const tours: WorkingTour[] = base.visites.map((v) => ({ ...structuredClone(v), source: "museum" as const }));
  const views: Record<string, number> = {};
  const viewsPrev: Record<string, number> = {};
  for (const e of base.exhibits) {
    views[e.id] = base.views ? (base.views[e.id] ?? 0) : 30 + (hashN(e.id) % 170);
    viewsPrev[e.id] = base.views ? views[e.id] : views[e.id] - 5;
  }
  const displayed: Record<string, number | string> = { "stat.exhibits": base.exhibits.length, "home.years": 40 };

  if (withDemo) {
    // 6 · Référentiel — étapes de visite fautives (cible : visite « hasards-heureux »)
    const t = tours.find((x) => x.slug === "hasards-heureux");
    if (t) {
      t.etapes = [...t.etapes, "inexistant-demo", t.etapes[0]];
      t.source = "demo";
    }
    // 8 · Valeurs atypiques / 3 · valeurs invalides / 6 · vues orphelines (cible : classement des plus vues)
    views["crispr"] = 9800;
    viewsPrev["crispr"] = 240;
    views["arnm"] = 55;
    viewsPrev["arnm"] = 210;
    views["ondes-gravitationnelles"] = -5;
    views["fantome-demo"] = 12;
    // 9 · Dérive — compteur affiché périmé (cible : total des expositions)
    displayed["stat.exhibits"] = base.exhibits.length - 1;
  }
  return { records, tours, views, viewsPrev, displayed, rooms: [...base.rooms] };
}
