// Catalogue de la Boutique des souvenirs : tout s'échange contre des jetons mémoire
// (virtuels, sans valeur monétaire). Les prix font foi côté serveur (src/app/boutique-actions.ts).
import type { Locale } from "./museum";

export type BoutiqueKind = "carte" | "fond" | "badge" | "certificat" | "objet";
type T = Record<Locale, string>;

export type BoutiqueItem = {
  id: string;
  kind: BoutiqueKind;
  cost: number;
  nom: T;
  description: T;
  /** Photo du musée utilisée (cartes, fonds d'écran) ou photo produit `boutique-<id>` (objets). */
  photo?: string;
  /** Légende imprimée sur la carte postale. */
  legende?: T;
  /** Variante graphique (badges, icône des objets sans photo). */
  art?: string;
};

export const boutiqueKinds: BoutiqueKind[] = ["carte", "fond", "badge", "certificat", "objet"];

export const boutiqueItems: BoutiqueItem[] = [
  // ——— Cartes postales (numériques, téléchargeables)
  {
    id: "carte-sidi-bou-said",
    kind: "carte",
    cost: 2,
    photo: "home-hero",
    nom: { fr: "Carte postale · Sidi Bou Saïd", ar: "بطاقة بريدية · سيدي بوسعيد" },
    description: { fr: "La porte bleue de l'entrée du musée, en carte postale à télécharger.", ar: "الباب الأزرق لمدخل المتحف، بطاقة بريدية للتحميل." },
    legende: { fr: "Bons baisers de Sidi Bou Saïd", ar: "تحيّات من سيدي بوسعيد" },
  },
  {
    id: "carte-mars",
    kind: "carte",
    cost: 2,
    photo: "vol-mars",
    nom: { fr: "Carte postale · Premiers pas sur Mars", ar: "بطاقة بريدية · أولى الخطوات على المريخ" },
    description: { fr: "Un coucher de soleil martien, souvenir de 2040.", ar: "غروب شمس على المريخ، ذكرى من سنة 2040." },
    legende: { fr: "Souvenir de Mars · 2040", ar: "ذكرى من المريخ · 2040" },
  },
  {
    id: "carte-recifs",
    kind: "carte",
    cost: 2,
    photo: "recifs",
    nom: { fr: "Carte postale · Récifs restaurés", ar: "بطاقة بريدية · الشعاب المستعادة" },
    description: { fr: "Les jardins de corail replantés, salle Climat & Océans.", ar: "حدائق المرجان المعاد زرعها، قاعة المناخ والمحيطات." },
    legende: { fr: "Les récifs reviennent", ar: "الشعاب تعود" },
  },
  {
    id: "carte-sahara",
    kind: "carte",
    cost: 2,
    photo: "solaire-pas-cher",
    nom: { fr: "Carte postale · Soleil du Sahara", ar: "بطاقة بريدية · شمس الصحراء" },
    description: { fr: "Les champs solaires du désert à l'heure dorée.", ar: "الحقول الشمسية في الصحراء عند الغروب." },
    legende: { fr: "L'énergie du Sahara", ar: "طاقة الصحراء" },
  },
  // ——— Fonds d'écran
  {
    id: "fond-espace",
    kind: "fond",
    cost: 3,
    photo: "salle-espace",
    nom: { fr: "Fond d'écran · La Terre vue d'en haut", ar: "خلفية · الأرض من الأعلى" },
    description: { fr: "La photo de la salle Espace, pour votre ordinateur ou votre téléphone.", ar: "صورة قاعة الفضاء لحاسوبك أو هاتفك." },
  },
  {
    id: "fond-tunisie",
    kind: "fond",
    cost: 3,
    photo: "salle-tunisie",
    nom: { fr: "Fond d'écran · Tunisie 2046", ar: "خلفية · تونس 2046" },
    description: { fr: "Les ruelles blanches et bleues de Sidi Bou Saïd.", ar: "أزقّة سيدي بوسعيد البيضاء والزرقاء." },
  },
  {
    id: "fond-climat",
    kind: "fond",
    cost: 3,
    photo: "salle-climat",
    nom: { fr: "Fond d'écran · Océan vivant", ar: "خلفية · محيط حيّ" },
    description: { fr: "Une tortue au-dessus d'un récif en bonne santé.", ar: "سلحفاة فوق شعاب مرجانية سليمة." },
  },
  // ——— Badges à collectionner
  {
    id: "badge-explorateur",
    kind: "badge",
    cost: 4,
    art: "explorateur",
    nom: { fr: "Badge · Explorateur du temps", ar: "شارة · مستكشف الزمن" },
    description: { fr: "Pour celles et ceux qui ont parcouru les salles du musée.", ar: "لمن جال في قاعات المتحف." },
  },
  {
    id: "badge-climat",
    kind: "badge",
    cost: 4,
    art: "climat",
    nom: { fr: "Badge · Gardien du climat", ar: "شارة · حارس المناخ" },
    description: { fr: "Un badge feuille-et-vague pour les défenseurs de la planète.", ar: "شارة الورقة والموجة لحماة الكوكب." },
  },
  {
    id: "badge-etoiles",
    kind: "badge",
    cost: 4,
    art: "etoiles",
    nom: { fr: "Badge · Voyageur des étoiles", ar: "شارة · مسافر النجوم" },
    description: { fr: "Un croissant et des étoiles, pour les rêveurs d'espace.", ar: "هلال ونجوم لعشّاق الفضاء." },
  },
  // ——— Certificat
  {
    id: "certificat-visite",
    kind: "certificat",
    cost: 8,
    nom: { fr: "Certificat de visite", ar: "شهادة زيارة" },
    description: { fr: "Un certificat imprimable à votre nom, avec vos jetons gagnés et souvenirs restaurés.", ar: "شهادة قابلة للطباعة باسمك، مع رموزك وذكرياتك المستعادة." },
  },
  // ——— Boutique symbolique (rien n'est expédié)
  {
    id: "objet-mug",
    kind: "objet",
    cost: 6,
    photo: "boutique-mug",
    art: "mug",
    nom: { fr: "Mug « Le futur est déjà un souvenir »", ar: "كوب « المستقبل ذكرى منذ الآن »" },
    description: { fr: "Un mug en céramique bleu de Sidi Bou Saïd.", ar: "كوب خزفي بأزرق سيدي بوسعيد." },
  },
  {
    id: "objet-tote",
    kind: "objet",
    cost: 7,
    photo: "boutique-tote",
    art: "tote",
    nom: { fr: "Tote bag Musée 2046", ar: "حقيبة متحف 2046" },
    description: { fr: "Un sac en toile écrue, arche laiton imprimée.", ar: "حقيبة من القماش الطبيعي بقوس نحاسي مطبوع." },
  },
  {
    id: "objet-affiche",
    kind: "objet",
    cost: 8,
    photo: "boutique-affiche",
    art: "affiche",
    nom: { fr: "Affiche de la frise 2006–2046", ar: "ملصق الخط الزمني 2006–2046" },
    description: { fr: "Quarante ans de souvenirs sur une grande affiche.", ar: "أربعون سنة من الذكريات على ملصق كبير." },
  },
  {
    id: "objet-porte-cles",
    kind: "objet",
    cost: 5,
    photo: "boutique-porte-cles",
    art: "cle",
    nom: { fr: "Porte-clés porte de Sidi Bou Saïd", ar: "ميدالية باب سيدي بوسعيد" },
    description: { fr: "Une petite porte bleue cloutée, en émail.", ar: "باب أزرق صغير مرصّع، من المينا." },
  },
  {
    id: "objet-carnet",
    kind: "objet",
    cost: 6,
    photo: "boutique-carnet",
    art: "carnet",
    nom: { fr: "Carnet de visite", ar: "دفتر الزيارة" },
    description: { fr: "Un carnet relié en lin pour noter vos souvenirs du futur.", ar: "دفتر مجلّد بالكتّان لتدوين ذكريات المستقبل." },
  },
  {
    id: "objet-zellige",
    kind: "objet",
    cost: 10,
    photo: "boutique-zellige",
    art: "zellige",
    nom: { fr: "Carreau de céramique tunisienne", ar: "بلاطة خزف تونسي" },
    description: { fr: "Un carreau peint à la main, motif étoile bleu et laiton.", ar: "بلاطة مرسومة يدويًا بنقش نجمة أزرق ونحاسي." },
  },
];

export const boutiqueItem = (id: string) => boutiqueItems.find((i) => i.id === id);
