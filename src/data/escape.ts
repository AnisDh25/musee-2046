// Cyber Escape Challenge « La route des souvenirs » — contenus du jeu.
// Ce fichier est envoyé au navigateur : il ne contient PAS les réponses des grandes énigmes
// (elles sont vérifiées côté serveur, voir src/lib/escape-server.ts).
// Les étapes rapides gardent leur bonne réponse en premier ; l'affichage mélange les choix.

import type { Locale } from "./museum";

export type T = Record<Locale, string>;
export type CharacterId = "elissa" | "hannibal";
export type EnigmaId = "forensics" | "crypto" | "web";
export type Chapter = 1 | 2 | 3;

type StageBase = {
  id: number; // 1..24
  chapter: Chapter;
  governorate: T;
  place: T;
  icon: string;
  map: { lat: number; lon: number };
};

export type QuickStage = StageBase & {
  kind: "quick";
  question: T;
  /** La bonne réponse est en premier. */
  choices: [T, T, T];
  letter: string;
};

export type EnigmaStage = StageBase & { kind: "enigma"; enigma: EnigmaId };
export type Stage = QuickStage | EnigmaStage;

const q = (
  id: number,
  chapter: Chapter,
  governorate: T,
  place: T,
  icon: string,
  map: [number, number],
  question: T,
  choices: [T, T, T],
  letter: string,
): QuickStage => ({ id, chapter, governorate, place, icon, map: { lat: map[0], lon: map[1] }, kind: "quick", question, choices, letter });

const e = (id: number, chapter: Chapter, governorate: T, place: T, icon: string, map: [number, number], enigma: EnigmaId): EnigmaStage => ({
  id,
  chapter,
  governorate,
  place,
  icon,
  map: { lat: map[0], lon: map[1] },
  kind: "enigma",
  enigma,
});

export const stages: Stage[] = [
  // ——— Chapitre 1 : Digital Forensics
  q(1, 1, { fr: "Tataouine", ar: "تطاوين" }, { fr: "Les ksour", ar: "القصور" }, "🏜️", [32.93, 10.45],
    { fr: "Quel mot de passe est le plus solide ?", ar: "أيّ كلمة سرّ هي الأقوى؟" },
    [{ fr: "Une longue phrase unique", ar: "جملة طويلة وفريدة" }, { fr: "123456", ar: "123456" }, { fr: "Sa date de naissance", ar: "تاريخ ميلادك" }], "M"),
  q(2, 1, { fr: "Médenine", ar: "مدنين" }, { fr: "Djerba", ar: "جربة" }, "🏝️", [33.81, 10.86],
    { fr: "Un e-mail urgent demande votre mot de passe. Que faire ?", ar: "رسالة بريد عاجلة تطلب كلمة سرّك. ماذا تفعل؟" },
    [{ fr: "Ne pas répondre et le signaler", ar: "لا أردّ وأبلّغ عنها" }, { fr: "L'envoyer", ar: "أرسلها" }, { fr: "Cliquer pour vérifier", ar: "أضغط على الرابط للتحقّق" }], "E"),
  q(3, 1, { fr: "Gabès", ar: "قابس" }, { fr: "L'oasis maritime", ar: "الواحة البحرية" }, "🌴", [33.89, 10.1],
    { fr: "Que signifie MFA ?", ar: "ماذا تعني MFA؟" },
    [{ fr: "Authentification à plusieurs facteurs", ar: "مصادقة متعدّدة العوامل" }, { fr: "Un type de virus", ar: "نوع من الفيروسات" }, { fr: "Un format d'image", ar: "صيغة صورة" }], "M"),
  q(4, 1, { fr: "Kébili", ar: "قبلي" }, { fr: "Douz, porte du désert", ar: "دوز، باب الصحراء" }, "🐪", [33.46, 9.02],
    { fr: "Pourquoi installer les mises à jour ?", ar: "لماذا نثبّت التحديثات؟" },
    [{ fr: "Elles corrigent des failles", ar: "لأنها تصلح الثغرات" }, { fr: "Elles effacent les mots de passe", ar: "لأنها تمحو كلمات السرّ" }, { fr: "Elles sont décoratives", ar: "لأنها للزينة فقط" }], "O"),
  q(5, 1, { fr: "Tozeur", ar: "توزر" }, { fr: "L'oasis", ar: "الواحة" }, "☀️", [33.92, 8.13],
    { fr: "Une clé USB trouvée par terre : que faire ?", ar: "وجدت مفتاح USB على الأرض: ماذا تفعل؟" },
    [{ fr: "La remettre au service informatique sans la brancher", ar: "أسلّمه لمصلحة الإعلامية دون توصيله" }, { fr: "La brancher", ar: "أوصله بحاسوبي" }, { fr: "La prêter", ar: "أعيره لصديق" }], "I"),
  q(6, 1, { fr: "Gafsa", ar: "قفصة" }, { fr: "Les piscines romaines", ar: "الأحواض الرومانية" }, "💧", [34.43, 8.78],
    { fr: "Que protège le HTTPS ?", ar: "ماذا يحمي HTTPS؟" },
    [{ fr: "Les données en transit", ar: "البيانات أثناء نقلها" }, { fr: "La batterie", ar: "البطارية" }, { fr: "Le disque dur contre les chutes", ar: "القرص الصلب من السقوط" }], "R"),
  q(7, 1, { fr: "Sidi Bouzid", ar: "سيدي بوزيد" }, { fr: "Les oliveraies", ar: "غابات الزيتون" }, "🫒", [35.04, 9.49],
    { fr: "La meilleure défense contre un rançongiciel ?", ar: "أفضل دفاع ضدّ برمجية الفدية؟" },
    [{ fr: "Des sauvegardes déconnectées et testées", ar: "نسخ احتياطية منفصلة ومُختبَرة" }, { fr: "Payer d'avance", ar: "الدفع مسبقًا" }, { fr: "Changer de fond d'écran", ar: "تغيير خلفية الشاشة" }], "E"),
  e(8, 1, { fr: "Sfax", ar: "صفاقس" }, { fr: "L'atelier de l'œuvre", ar: "ورشة العمل الفنّي" }, "🖼️", [34.74, 10.76], "forensics"),

  // ——— Chapitre 2 : Cryptography
  q(9, 2, { fr: "Mahdia", ar: "المهدية" }, { fr: "Skifa Kahla", ar: "السقيفة الكحلاء" }, "🚪", [35.5, 11.06],
    { fr: "Base64 est…", ar: "Base64 هو…" },
    [{ fr: "Un encodage réversible", ar: "ترميز قابل للعكس" }, { fr: "Un chiffrement secret", ar: "تشفير سرّي" }, { fr: "Un antivirus", ar: "مضادّ فيروسات" }], "J"),
  q(10, 2, { fr: "Monastir", ar: "المنستير" }, { fr: "Le Ribat", ar: "الرباط" }, "🏰", [35.78, 10.83],
    { fr: "Dans le chiffre de César, avec un décalage de 3, A devient…", ar: "في شيفرة قيصر بإزاحة 3، يصبح الحرف A…" },
    [{ fr: "D", ar: "D" }, { fr: "C", ar: "C" }, { fr: "X", ar: "X" }], "A"),
  q(11, 2, { fr: "Sousse", ar: "سوسة" }, { fr: "La médina", ar: "المدينة العتيقة" }, "🏘️", [35.83, 10.64],
    { fr: "Une empreinte (hash) sert surtout à…", ar: "تُستعمل البصمة (hash) أساسًا لـ…" },
    [{ fr: "Vérifier qu'une donnée n'a pas changé", ar: "التحقّق من أنّ البيانات لم تتغيّر" }, { fr: "Compresser une vidéo", ar: "ضغط فيديو" }, { fr: "Accélérer le Wi-Fi", ar: "تسريع الواي فاي" }], "S"),
  q(12, 2, { fr: "Kairouan", ar: "القيروان" }, { fr: "La Grande Mosquée", ar: "الجامع الكبير" }, "🕌", [35.68, 10.1],
    { fr: "Pour la méthode de Vigenère, il faut…", ar: "طريقة فيجنير تحتاج إلى…" },
    [{ fr: "Un mot-clé", ar: "كلمة مفتاح" }, { fr: "Une empreinte digitale", ar: "بصمة إصبع" }, { fr: "Une adresse IP", ar: "عنوان IP" }], "M"),
  q(13, 2, { fr: "Kasserine", ar: "القصرين" }, { fr: "Sbeïtla", ar: "سبيطلة" }, "🏛️", [35.23, 9.12],
    { fr: "Les métadonnées EXIF d'une photo peuvent contenir…", ar: "قد تحتوي بيانات EXIF الوصفية لصورة على…" },
    [{ fr: "La date et le lieu de prise de vue", ar: "تاريخ ومكان التقاطها" }, { fr: "Toujours le mot de passe de la banque", ar: "كلمة سرّ البنك دائمًا" }, { fr: "Rien du tout", ar: "لا شيء" }], "I"),
  q(14, 2, { fr: "Siliana", ar: "سليانة" }, { fr: "Makthar", ar: "مكثر" }, "⛰️", [35.86, 9.2],
    { fr: "Chiffrement symétrique :", ar: "التشفير المتناظر:" },
    [{ fr: "La même clé chiffre et déchiffre", ar: "المفتاح نفسه يشفّر ويفكّ التشفير" }, { fr: "Il n'utilise aucune clé", ar: "لا يستعمل أيّ مفتاح" }, { fr: "La clé est toujours publique", ar: "المفتاح علنيّ دائمًا" }], "N"),
  q(15, 2, { fr: "Le Kef", ar: "الكاف" }, { fr: "La Kasbah", ar: "القصبة" }, "🏯", [36.18, 8.71],
    { fr: "Que doit stocker un site à la place d'un mot de passe en clair ?", ar: "ماذا يجب أن يخزّن موقع بدل كلمة السرّ الواضحة؟" },
    [{ fr: "Une empreinte salée et lente à calculer", ar: "بصمة مُملّحة وبطيئة الحساب" }, { fr: "Une capture d'écran", ar: "لقطة شاشة" }, { fr: "Le mot de passe à l'envers", ar: "كلمة السرّ مقلوبة" }], "S"),
  e(16, 2, { fr: "Jendouba", ar: "جندوبة" }, { fr: "Bulla Regia", ar: "بلاريجيا" }, "📜", [36.56, 8.75], "crypto"),

  // ——— Chapitre 3 : Web Security
  q(17, 3, { fr: "Béja", ar: "باجة" }, { fr: "Dougga", ar: "دقّة" }, "🎭", [36.42, 9.22],
    { fr: "Qui doit vérifier les droits d'un utilisateur ?", ar: "من يجب أن يتحقّق من صلاحيات المستخدم؟" },
    [{ fr: "Le serveur", ar: "الخادم" }, { fr: "Seulement le navigateur", ar: "المتصفّح فقط" }, { fr: "L'utilisateur lui-même", ar: "المستخدم نفسه" }], "L"),
  q(18, 3, { fr: "Zaghouan", ar: "زغوان" }, { fr: "Le Temple des Eaux", ar: "معبد المياه" }, "⛲", [36.4, 10.14],
    { fr: "Une injection SQL vise surtout…", ar: "يستهدف حقن SQL أساسًا…" },
    [{ fr: "La base de données", ar: "قاعدة البيانات" }, { fr: "L'écran", ar: "الشاشة" }, { fr: "L'imprimante", ar: "الطابعة" }], "U"),
  q(19, 3, { fr: "Nabeul", ar: "نابل" }, { fr: "Les potiers", ar: "الفخّارون" }, "🏺", [36.45, 10.74],
    { fr: "Une faille XSS permet d'injecter…", ar: "تسمح ثغرة XSS بحقن…" },
    [{ fr: "Un script dans une page web", ar: "سكريبت في صفحة ويب" }, { fr: "De l'encre", ar: "حبر" }, { fr: "Un câble réseau", ar: "كابل شبكة" }], "M"),
  q(20, 3, { fr: "Ben Arous", ar: "بن عروس" }, { fr: "Le Boukornine", ar: "جبل بوقرنين" }, "⛰️", [36.71, 10.33],
    { fr: "Un pare-feu sert à…", ar: "يُستعمل جدار الحماية لـ…" },
    [{ fr: "Filtrer le trafic réseau", ar: "تصفية حركة الشبكة" }, { fr: "Refroidir le processeur", ar: "تبريد المعالج" }, { fr: "Retoucher des photos", ar: "تعديل الصور" }], "I"),
  q(21, 3, { fr: "Tunis", ar: "تونس" }, { fr: "La Zitouna", ar: "جامع الزيتونة" }, "🕌", [36.8, 10.17],
    { fr: "Sur un Wi-Fi public, il vaut mieux…", ar: "على شبكة واي فاي عمومية، من الأفضل…" },
    [{ fr: "Éviter les opérations sensibles ou utiliser un VPN", ar: "تجنّب العمليات الحسّاسة أو استعمال VPN" }, { fr: "Partager ses mots de passe", ar: "مشاركة كلمات السرّ" }, { fr: "Désactiver HTTPS", ar: "تعطيل HTTPS" }], "E"),
  q(22, 3, { fr: "Manouba", ar: "منوبة" }, { fr: "Le palais de la Rose", ar: "قصر الوردة" }, "🌹", [36.81, 10.06],
    { fr: "Le principe du moindre privilège :", ar: "مبدأ أقلّ الصلاحيات:" },
    [{ fr: "Donner seulement les droits nécessaires", ar: "منح الصلاحيات الضرورية فقط" }, { fr: "Tout le monde administrateur", ar: "الجميع مديرون" }, { fr: "Aucun compte", ar: "لا حسابات" }], "R"),
  q(23, 3, { fr: "Ariana", ar: "أريانة" }, { fr: "Les roses", ar: "الورود" }, "🌸", [36.87, 10.19],
    { fr: "Un cadenas HTTPS garantit-il qu'un site est honnête ?", ar: "هل يضمن قفل HTTPS أنّ الموقع نزيه؟" },
    [{ fr: "Non, il protège surtout la connexion", ar: "لا، هو يحمي الاتصال أساسًا" }, { fr: "Oui, toujours", ar: "نعم، دائمًا" }, { fr: "Seulement la nuit", ar: "فقط ليلًا" }], "E"),
  e(24, 3, { fr: "Bizerte", ar: "بنزرت" }, { fr: "Le Vieux Port", ar: "الميناء القديم" }, "⚓", [37.27, 9.87], "web"),
];

export const TOTAL_STAGES = stages.length;
export const enigmaStageId: Record<EnigmaId, number> = { forensics: 8, crypto: 16, web: 24 };
export const chapterOf: Record<EnigmaId, Chapter> = { forensics: 1, crypto: 2, web: 3 };
export const chapterColor: Record<Chapter, string> = { 1: "var(--color-lune)", 2: "var(--color-sidi)", 3: "#e07bc0" };

/** Les 7 étapes rapides d'un chapitre, dans l'ordre. */
export const quickStagesOf = (chapter: Chapter) =>
  stages.filter((s): s is QuickStage => s.kind === "quick" && s.chapter === chapter);

/** Mot de passe d'un chapitre : les 7 lettres de ses étapes rapides (MEMOIRE, JASMINS, LUMIERE). */
export const chapterPassword = (chapter: Chapter) =>
  quickStagesOf(chapter)
    .map((s) => s.letter)
    .join("");

// ——— Personnages
export const characters: Record<
  CharacterId,
  { name: T; title: T; quote: T; bonus: T; lines: T[] }
> = {
  elissa: {
    name: { fr: "Élissa", ar: "عليسة" },
    title: { fr: "Stratège, fondatrice de Carthage", ar: "استراتيجية، مؤسِّسة قرطاج" },
    quote: { fr: "« Observons avant d'agir. »", ar: "« لنلاحظ قبل أن نتحرّك. »" },
    bonus: { fr: "1 indice gratuit par chapitre, centré sur les messages", ar: "تلميح مجاني في كل فصل، يركّز على الرسائل" },
    lines: [
      { fr: "Observons avant d'agir.", ar: "لنلاحظ قبل أن نتحرّك." },
      { fr: "Chaque message dit plus qu'il n'en a l'air.", ar: "كل رسالة تقول أكثر ممّا يبدو." },
      { fr: "Une cité solide commence par des murs bien pensés.", ar: "المدينة المتينة تبدأ بأسوار مدروسة." },
      { fr: "Lisons calmement : la réponse est déjà là.", ar: "لنقرأ بهدوء: الجواب موجود." },
    ],
  },
  hannibal: {
    name: { fr: "Hannibal", ar: "حنبعل" },
    title: { fr: "Général tacticien", ar: "قائد تكتيكي" },
    quote: { fr: "« Chaque obstacle a un passage. »", ar: "« لكل عائق ممرّ. »" },
    bonus: { fr: "1 indice gratuit par chapitre, centré sur les traces", ar: "تلميح مجاني في كل فصل، يركّز على الآثار" },
    lines: [
      { fr: "Chaque obstacle a un passage.", ar: "لكل عائق ممرّ." },
      { fr: "Le faussaire a laissé des traces. Suivons-les.", ar: "ترك المزوِّر آثارًا. لنتبعها." },
      { fr: "On a franchi les Alpes ; on franchira ce verrou.", ar: "عبرنا جبال الألب، وسنعبر هذا القفل." },
      { fr: "Vite et juste : avançons.", ar: "بسرعة ودقّة: لنتقدّم." },
    ],
  },
};

// ——— Grandes énigmes (contenu public : mise en scène, indices, protection)
export const VISITOR_TOKEN = "eyJ1dGlsaXNhdGV1ciI6Im1pcmFnZSIsInJvbGUiOiJ2aXNpdGV1ciJ9";
export const INTERCEPTED_MESSAGE = "ZP KJUTKS OC AIYJGLQMM IJH XQMIKV";

export const exifFields: { key: string; value: string }[] = [
  { key: "FileName", value: "tunisie-2046.jpg" },
  { key: "ImageSize", value: "4096 × 2731" },
  { key: "Make", value: "Musée 2046 · Atelier numérique" },
  { key: "Model", value: "Scanner Lune-3" },
  { key: "Artist", value: "Conservation — Salle Tunisie 2046" },
  { key: "DateTimeOriginal", value: "2051:03:14 02:46:00" },
  { key: "Software", value: "Effaceur v1" },
  { key: "GPSPosition", value: "34.7406 N, 10.7603 E" },
  { key: "UserComment", value: "T0xJVklFUg==" },
];

export const enigmas: Record<
  EnigmaId,
  {
    domain: T;
    title: T;
    intro: T;
    hints: [T, T, T];
    free: Record<CharacterId, T>;
    protection: T;
    answerLabel: T;
  }
> = {
  forensics: {
    domain: { fr: "Digital Forensics", ar: "التحقيق الرقمي" },
    title: { fr: "L'œuvre falsifiée", ar: "العمل المزوَّر" },
    intro: {
      fr: "L'œuvre « Tunisie 2046 » de la salle a été remplacée par une copie. Inspectez le fichier : le faussaire y a laissé un mot caché, et ce mot servira de clé plus loin.",
      ar: "استُبدل عمل « تونس 2046 » بنسخة مزوّرة. افحص الملف: ترك المزوِّر كلمة مخفيّة ستكون مفتاحًا لاحقًا.",
    },
    hints: [
      { fr: "Regardez la date de prise de vue. Le musée est en 2046…", ar: "انظر إلى تاريخ التقاط الصورة. المتحف في عام 2046…" },
      { fr: "Un commentaire est caché dans le fichier.", ar: "هناك تعليق مخفيّ في الملف." },
      { fr: "Les « == » finaux évoquent le Base64. Décodez-le avec l'outil.", ar: "علامتا « == » في النهاية تدلّان على Base64. فُكّه بالأداة." },
    ],
    free: {
      elissa: {
        fr: "Élissa : « Un message peut dormir dans un champ que personne ne lit : le commentaire du fichier. »",
        ar: "عليسة: « قد تختبئ رسالة في حقل لا يقرؤه أحد: تعليق الملف. »",
      },
      hannibal: {
        fr: "Hannibal : « Une trace venue du futur trahit le faussaire : regardez la date. »",
        ar: "حنبعل: « أثر قادم من المستقبل يفضح المزوِّر: انظر إلى التاريخ. »",
      },
    },
    protection: {
      fr: "Vérifiez et nettoyez les métadonnées avant de publier une photo : elles révèlent la date, le lieu, l'appareil… et elles peuvent être falsifiées. Ne prenez jamais une métadonnée pour une preuve.",
      ar: "تحقّق من البيانات الوصفية ونظّفها قبل نشر صورة: فهي تكشف التاريخ والمكان والجهاز… ويمكن تزويرها. لا تعتبر بيانات وصفية دليلًا قاطعًا.",
    },
    answerLabel: { fr: "Mot caché", ar: "الكلمة المخفيّة" },
  },
  crypto: {
    domain: { fr: "Cryptographie", ar: "التشفير" },
    title: { fr: "Le message de Bulla Regia", ar: "رسالة بلاريجيا" },
    intro: {
      fr: "Dans les maisons souterraines de Bulla Regia, un message chiffré du faussaire a été intercepté. Déchiffrez-le pour découvrir le nom de son compte.",
      ar: "في المنازل الجوفية لبلاريجيا، اعتُرضت رسالة مشفّرة من المزوِّر. فُكّ تشفيرها لتكتشف اسم حسابه.",
    },
    hints: [
      { fr: "La clé a été trouvée à Sfax.", ar: "وُجد المفتاح في صفاقس." },
      { fr: "La méthode porte le nom d'un Français : Vigenère.", ar: "تحمل الطريقة اسم فرنسي: فيجنير." },
      { fr: "La réponse est le dernier mot du message.", ar: "الجواب هو آخر كلمة في الرسالة." },
    ],
    free: {
      elissa: {
        fr: "Élissa : « Ce message a une clé, et vous l'avez rapportée de Sfax. »",
        ar: "عليسة: « لهذه الرسالة مفتاح، وقد جلبته من صفاقس. »",
      },
      hannibal: {
        fr: "Hannibal : « Les traces mènent à Kairouan : on y parlait d'un mot-clé. »",
        ar: "حنبعل: « الآثار تقود إلى القيروان: هناك تحدّثنا عن كلمة مفتاح. »",
      },
    },
    protection: {
      fr: "Le chiffre de Vigenère se casse en quelques minutes. Utilisez des algorithmes modernes et éprouvés (AES, ChaCha20), jamais un chiffrement « maison ».",
      ar: "تُكسر شيفرة فيجنير في دقائق. استعمل خوارزميات حديثة ومُجرَّبة (AES وChaCha20)، ولا تستعمل تشفيرًا « منزليًا » أبدًا.",
    },
    answerLabel: { fr: "Nom du compte du faussaire", ar: "اسم حساب المزوِّر" },
  },
  web: {
    domain: { fr: "Sécurité web", ar: "أمن الويب" },
    title: { fr: "La console du Vieux Port", ar: "وحدة تحكّم الميناء القديم" },
    intro: {
      fr: "Au Vieux Port de Bizerte, la console du conservateur est restée ouverte sur la session de « mirage ». Elle refuse d'ouvrir le coffre des souvenirs : il faut le rôle de conservateur. Le jeton de session est-il vraiment protégé ?",
      ar: "في الميناء القديم ببنزرت، بقيت وحدة تحكّم المحافظ مفتوحة على جلسة « mirage ». ترفض فتح خزانة الذكريات: يلزم دور المحافظ. هل رمز الجلسة محميّ فعلًا؟",
    },
    hints: [
      { fr: "Le jeton n'est pas chiffré.", ar: "الرمز غير مشفّر." },
      { fr: "Décodez-le avec l'outil Base64.", ar: "فُكّه بأداة Base64." },
      { fr: "Quel rôle ouvre la porte ? Modifiez-le, réencodez, puis présentez le jeton.", ar: "أيّ دور يفتح الباب؟ غيّره، أعد الترميز، ثم قدّم الرمز." },
    ],
    free: {
      elissa: {
        fr: "Élissa : « Ce jeton n'est pas un secret, c'est un message encodé. Lisez-le. »",
        ar: "عليسة: « هذا الرمز ليس سرًّا، إنّه رسالة مُرمَّزة. اقرأها. »",
      },
      hannibal: {
        fr: "Hannibal : « La trace laissée par mirage dit \"visiteur\". Changez ce rôle. »",
        ar: "حنبعل: « الأثر الذي تركه mirage يقول \"visiteur\". غيّر هذا الدور. »",
      },
    },
    protection: {
      fr: "Un jeton simplement encodé se modifie à volonté. Signez les jetons (JWT signé, HMAC) et vérifiez toujours les droits côté serveur, jamais seulement dans le navigateur.",
      ar: "الرمز المُرمَّز فقط يمكن تعديله بسهولة. وقّع الرموز (JWT موقَّع، HMAC) وتحقّق دائمًا من الصلاحيات في الخادم، لا في المتصفّح فقط.",
    },
    answerLabel: { fr: "Code de restauration", ar: "رمز الاستعادة" },
  },
};

// ——— Textes d'interface
const fr = {
  room: "Salle des Archives Corrompues",
  badge: "Cyber Escape Challenge",
  title: "La route des souvenirs",
  lead: "Les souvenirs de la salle « Tunisie 2046 » s'effacent : un faussaire numérique, L'Effaceur, les sabote. Traversez les 24 gouvernorats, de Tataouine à Bizerte, et restaurez-les avant l'aube.",
  rules: [
    "Chaque gouvernorat pose une question : la bonne réponse restaure le souvenir et donne une lettre.",
    "Les 7 lettres d'un chapitre forment le mot de passe de sa grande énigme (Sfax, Jendouba, Bizerte).",
    "Les indices sont toujours disponibles. Votre progression est enregistrée sur cet appareil.",
  ],
  start: "Commencer",
  resume: "Reprendre",
  restart: "Recommencer",
  restartConfirm: "Effacer la progression ?",
  yes: "Oui, effacer",
  no: "Annuler",
  jury: "Mode jury",
  juryOn: "Mode jury actif",
  juryHelp: "Les grandes énigmes 8, 16 et 24 sont débloquées ; les mots de passe des chapitres sont affichés.",
  juryOff: "Quitter le mode jury",
  who: "Qui mènera la mission ?",
  choose: "Choisir",
  chosen: "Choisi",
  go: "Partir en mission",
  bonus: "Bonus",
  restored: "souvenirs restaurés",
  chapter: "Chapitre",
  chapters: { 1: "Digital Forensics", 2: "Cryptographie", 3: "Sécurité web" } as Record<Chapter, string>,
  letters: "Lettres du chapitre",
  mapTitle: "Carte de la mission",
  greaterTunis: "Grand Tunis",
  stagesList: "Étapes de la mission",
  locked: "Verrouillée",
  active: "En cours",
  done: "Restaurée",
  bigEnigma: "Grande énigme",
  lockedMsg: "Terminez l'étape précédente.",
  step: "Étape",
  of: "sur",
  check: "Vérifier",
  checking: "Vérification…",
  success: "Souvenir restauré !",
  chipReward: "+1 Jeton mémoire ajouté à votre collection.",
  chipAlready: "Ce souvenir vous a déjà rapporté son jeton mémoire.",
  memoryChipsLink: "Voir mes Jetons mémoire",
  letterWon: "Lettre récupérée :",
  wrongQuick: "Pas encore. Relisez la question et réessayez.",
  wrong: "Pas encore. Observez bien l'indice.",
  next: "Étape suivante",
  open: "Ouvrir l'énigme",
  back: "Retour à la carte",
  gateTitle: "Mot de passe du chapitre",
  gateHelp: "Assemblez les 7 lettres récupérées dans ce chapitre.",
  gateWrong: "Ce n'est pas le mot de passe. Relisez les lettres du chapitre.",
  gateJury: "Mot de passe (mode jury) :",
  fill: "Remplir",
  unlock: "Déverrouiller",
  hints: "Indices",
  hint: "Indice",
  showHint: "Afficher l'indice suivant",
  freeHint: "Indice offert par votre personnage",
  hintsUsed: "indices utilisés",
  evidence: "Pièce à conviction",
  inspect: "Inspecter le fichier",
  hideMeta: "Masquer les métadonnées",
  metaTitle: "Métadonnées du fichier",
  artworkAlt: "Copie numérique de l'œuvre « Tunisie 2046 » : une lune dorée au-dessus d'un olivier, traversée par une bande de pixels corrompus.",
  b64Tool: "Outil Base64",
  b64Input: "Texte",
  decode: "Décoder",
  encode: "Encoder",
  b64Error: "Ce texte n'est pas du Base64 valide.",
  result: "Résultat",
  copyHere: "Copier dans l'outil",
  intercepted: "Message intercepté",
  vigTool: "Déchiffreur de Vigenère",
  vigKey: "Clé",
  vigText: "Message chiffré",
  vigOut: "Texte déchiffré",
  vigNote: "Alphabet A–Z ; les espaces ne consomment pas la clé.",
  console: "Console du conservateur (simulation)",
  present: "Présenter un jeton",
  send: "Envoyer",
  tokenRefused: "ACCÈS REFUSÉ",
  tokenBad: "Jeton illisible : ce n'est pas du Base64 contenant du JSON.",
  roleIs: "rôle",
  roleNeeded: "rôle requis : conservateur",
  granted: "ACCÈS ACCORDÉ — code de restauration :",
  network: "Le serveur ne répond pas. Vérifiez la connexion et réessayez.",
  answer: "Votre réponse",
  protectTitle: "Comment se protéger",
  continue: "Continuer",
  solvedWith: "Réponse trouvée :",
  victoryTitle: "La salle « Tunisie 2046 » est restaurée !",
  victoryLead: "L'Effaceur est démasqué et les 24 souvenirs brillent à nouveau. Merci pour votre vigilance.",
  recap: "Récapitulatif de la mission",
  backMuseum: "Retour au musée",
  replay: "Rejouer",
  missionBy: "Mission menée par",
  progress: "Progression",
};

export type EscapeDict = typeof fr;

const ar: EscapeDict = {
  room: "قاعة الأرشيف التالف",
  badge: "Cyber Escape Challenge",
  title: "طريق الذكريات",
  lead: "ذكريات قاعة « تونس 2046 » تتلاشى: مزوِّر رقمي اسمه « الماحي » يخرّبها. اعبر الولايات الأربع والعشرين، من تطاوين إلى بنزرت، واستعدها قبل الفجر.",
  rules: [
    "تطرح كل ولاية سؤالًا: الجواب الصحيح يستعيد الذكرى ويمنحك حرفًا.",
    "تُكوّن الحروف السبعة لكل فصل كلمة سرّ لغزه الكبير (صفاقس، جندوبة، بنزرت).",
    "التلميحات متاحة دائمًا. يُحفظ تقدّمك على هذا الجهاز.",
  ],
  start: "ابدأ",
  resume: "واصل",
  restart: "ابدأ من جديد",
  restartConfirm: "مسح التقدّم؟",
  yes: "نعم، امسح",
  no: "إلغاء",
  jury: "وضع لجنة التحكيم",
  juryOn: "وضع لجنة التحكيم مُفعّل",
  juryHelp: "الألغاز الكبرى 8 و16 و24 مفتوحة، وكلمات سرّ الفصول معروضة.",
  juryOff: "الخروج من وضع اللجنة",
  who: "من سيقود المهمّة؟",
  choose: "اختر",
  chosen: "تمّ الاختيار",
  go: "انطلق في المهمّة",
  bonus: "مكافأة",
  restored: "ذكريات مُستعادة",
  chapter: "الفصل",
  chapters: { 1: "التحقيق الرقمي", 2: "التشفير", 3: "أمن الويب" },
  letters: "حروف الفصل",
  mapTitle: "خريطة المهمّة",
  greaterTunis: "تونس الكبرى",
  stagesList: "محطات المهمّة",
  locked: "مقفلة",
  active: "جارية",
  done: "مُستعادة",
  bigEnigma: "لغز كبير",
  lockedMsg: "أكمل المحطة السابقة.",
  step: "المحطة",
  of: "من",
  check: "تحقّق",
  checking: "جارٍ التحقّق…",
  success: "استُعيدت الذكرى!",
  chipReward: "أُضيف رمز ذاكرة واحد إلى مجموعتك.",
  chipAlready: "سبق أن منحتك هذه الذكرى رمز الذاكرة.",
  memoryChipsLink: "عرض رموز الذاكرة",
  letterWon: "الحرف المُسترجَع:",
  wrongQuick: "ليس بعد. أعد قراءة السؤال وحاول مجدّدًا.",
  wrong: "ليس بعد. تأمّل التلميح جيدًا.",
  next: "المحطة التالية",
  open: "افتح اللغز",
  back: "العودة إلى الخريطة",
  gateTitle: "كلمة سرّ الفصل",
  gateHelp: "اجمع الحروف السبعة التي استرجعتها في هذا الفصل.",
  gateWrong: "هذه ليست كلمة السرّ. أعد قراءة حروف الفصل.",
  gateJury: "كلمة السرّ (وضع اللجنة):",
  fill: "املأ",
  unlock: "افتح",
  hints: "تلميحات",
  hint: "تلميح",
  showHint: "اعرض التلميح التالي",
  freeHint: "تلميح مجاني من شخصيّتك",
  hintsUsed: "تلميحات مُستعملة",
  evidence: "الدليل",
  inspect: "افحص الملف",
  hideMeta: "أخفِ البيانات الوصفية",
  metaTitle: "البيانات الوصفية للملف",
  artworkAlt: "نسخة رقمية من عمل « تونس 2046 »: قمر ذهبي فوق شجرة زيتون، يقطعها شريط من البكسلات التالفة.",
  b64Tool: "أداة Base64",
  b64Input: "النص",
  decode: "فكّ الترميز",
  encode: "رمّز",
  b64Error: "هذا النص ليس Base64 صالحًا.",
  result: "النتيجة",
  copyHere: "انسخ إلى الأداة",
  intercepted: "الرسالة المُعترَضة",
  vigTool: "فاكّ شيفرة فيجنير",
  vigKey: "المفتاح",
  vigText: "الرسالة المشفّرة",
  vigOut: "النص بعد فكّ التشفير",
  vigNote: "الأبجدية A–Z؛ المسافات لا تستهلك المفتاح.",
  console: "وحدة تحكّم المحافظ (محاكاة)",
  present: "قدّم رمزًا",
  send: "أرسل",
  tokenRefused: "الدخول مرفوض",
  tokenBad: "رمز غير مقروء: ليس Base64 يحتوي على JSON.",
  roleIs: "الدور",
  roleNeeded: "الدور المطلوب: conservateur",
  granted: "الدخول مسموح — رمز الاستعادة:",
  network: "الخادم لا يستجيب. تحقّق من الاتصال وأعد المحاولة.",
  answer: "جوابك",
  protectTitle: "كيف تحمي نفسك",
  continue: "واصل",
  solvedWith: "الجواب:",
  victoryTitle: "استُعيدت قاعة « تونس 2046 »!",
  victoryLead: "انكشف « الماحي » وعادت الذكريات الأربع والعشرون تتلألأ. شكرًا على يقظتك.",
  recap: "ملخّص المهمّة",
  backMuseum: "العودة إلى المتحف",
  replay: "العب من جديد",
  missionBy: "قاد المهمّة",
  progress: "التقدّم",
};

export const escapeDict: Record<Locale, EscapeDict> = { fr, ar };
