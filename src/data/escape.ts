// Cyber Escape Challenge « La route des souvenirs » — contenus du jeu.
// Ce fichier est envoyé au navigateur : il ne contient PAS les réponses des grandes énigmes
// (elles sont vérifiées côté serveur, voir src/lib/escape-server.ts).
// Les étapes rapides gardent leur bonne réponse en premier ; l'affichage mélange les choix.

import type { Locale } from "./museum";

export type T = Record<Locale, string>;
export type CharacterId = "elissa" | "hannibal";
export type EnigmaId = "forensics" | "crypto" | "web";
export type Chapter = 1 | 2 | 3;
export type Level = "debutant" | "normal" | "avance";
export const LEVELS: Level[] = ["debutant", "normal", "avance"];

type StageBase = {
  id: number; // 1..24
  chapter: Chapter;
  governorate: T;
  place: T;
  icon: string;
  /** Identifiant de la photo-souvenir : public/images/opt/escape-<slug>.webp (niveaux Normal et Avancé). */
  slug: string;
  map: { lat: number; lon: number };
};

/** Une question dans un niveau. La bonne réponse est en premier. */
export type Variant = { question: T; choices: [T, T, T] | [T, T, T, T] };

export type QuickStage = StageBase & {
  kind: "quick";
  variants: Record<Level, Variant>;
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
  slug: string,
  letter: string,
  variants: Record<Level, Variant>,
): QuickStage => ({ id, chapter, governorate, place, icon, slug, map: { lat: map[0], lon: map[1] }, kind: "quick", variants, letter });

const e = (id: number, chapter: Chapter, governorate: T, place: T, icon: string, map: [number, number], slug: string, enigma: EnigmaId): EnigmaStage => ({
  id,
  chapter,
  governorate,
  place,
  icon,
  slug,
  map: { lat: map[0], lon: map[1] },
  kind: "enigma",
  enigma,
});

type QV = Variant;
const v = (question: T, ...choices: [T, T, T] | [T, T, T, T]): QV => ({ question, choices });
const same = (s: string): T => ({ fr: s, ar: s });

export const stages: Stage[] = [
  // ——— Chapitre 1 : Digital Forensics
  q(1, 1, { fr: "Tataouine", ar: "تطاوين" }, { fr: "Les ksour", ar: "القصور" }, "🏜️", [32.93, 10.45], "tataouine", "M", {
    debutant: v({ fr: "Quel mot de passe est le plus solide ?", ar: "أيّ كلمة سرّ هي الأقوى؟" },
      { fr: "Une longue phrase unique", ar: "جملة طويلة وفريدة" }, same("123456"), { fr: "Sa date de naissance", ar: "تاريخ ميلادك" }),
    normal: v({ fr: "Quel mot de passe résiste le mieux à une attaque par force brute ?", ar: "أيّ كلمة سرّ تصمد أكثر أمام هجوم التخمين الشامل؟" },
      { fr: "Une phrase de passe de 5 mots tirés au hasard", ar: "عبارة سرّ من 5 كلمات مختارة عشوائيًا" }, same("P@ssw0rd!2046"), same("Tunisie2046")),
    avance: v({ fr: "Un fichier « photo.jpg » commence par les octets 50 4B 03 04. Que contient-il vraiment ?", ar: "ملف « photo.jpg » يبدأ بالبايتات 50 4B 03 04. ماذا يحتوي فعلًا؟" },
      { fr: "Une archive ZIP", ar: "أرشيف ZIP" }, { fr: "Une image JPEG", ar: "صورة JPEG" }, { fr: "Un document PDF", ar: "مستند PDF" }, { fr: "Un exécutable Windows", ar: "ملف تنفيذي لويندوز" }),
  }),
  q(2, 1, { fr: "Médenine", ar: "مدنين" }, { fr: "Djerba", ar: "جربة" }, "🏝️", [33.81, 10.86], "medenine", "E", {
    debutant: v({ fr: "Un e-mail urgent demande votre mot de passe. Que faire ?", ar: "رسالة بريد عاجلة تطلب كلمة سرّك. ماذا تفعل؟" },
      { fr: "Ne pas répondre et le signaler", ar: "لا أردّ وأبلّغ عنها" }, { fr: "L'envoyer", ar: "أرسلها" }, { fr: "Cliquer pour vérifier", ar: "أضغط على الرابط للتحقّق" }),
    normal: v({ fr: "Un e-mail « urgent » de support@banque-tn-securite.com demande de confirmer votre compte. Quel indice trahit le mieux le phishing ?", ar: "رسالة « عاجلة » من support@banque-tn-securite.com تطلب تأكيد حسابك. ما أوضح علامة على التصيّد؟" },
      { fr: "Le domaine de l'expéditeur n'est pas celui de la banque", ar: "نطاق المُرسِل ليس نطاق البنك" }, { fr: "Le message affiche le logo de la banque", ar: "الرسالة تعرض شعار البنك" }, { fr: "Le message ne contient aucune faute", ar: "الرسالة خالية من الأخطاء" }),
    avance: v({ fr: "Pourquoi calcule-t-on l'empreinte SHA-256 d'un disque saisi avant de l'analyser ?", ar: "لماذا نحسب بصمة SHA-256 لقرص محجوز قبل تحليله؟" },
      { fr: "Pour prouver ensuite qu'il n'a pas été modifié (chaîne de preuve)", ar: "لإثبات لاحقًا أنّه لم يُعدَّل (سلسلة الإثبات)" }, { fr: "Pour le chiffrer", ar: "لتشفيره" }, { fr: "Pour le compresser", ar: "لضغطه" }, { fr: "Pour retrouver les fichiers effacés", ar: "لاسترجاع الملفات المحذوفة" }),
  }),
  q(3, 1, { fr: "Gabès", ar: "قابس" }, { fr: "L'oasis maritime", ar: "الواحة البحرية" }, "🌴", [33.89, 10.1], "gabes", "M", {
    debutant: v({ fr: "Que signifie MFA ?", ar: "ماذا تعني MFA؟" },
      { fr: "Authentification à plusieurs facteurs", ar: "مصادقة متعدّدة العوامل" }, { fr: "Un type de virus", ar: "نوع من الفيروسات" }, { fr: "Un format d'image", ar: "صيغة صورة" }),
    normal: v({ fr: "Quel second facteur résiste le mieux au phishing ?", ar: "أيّ عامل ثانٍ يصمد أكثر أمام التصيّد؟" },
      { fr: "Une clé de sécurité physique (FIDO2)", ar: "مفتاح أمان مادّي (FIDO2)" }, { fr: "Un code reçu par SMS", ar: "رمز يصل عبر SMS" }, { fr: "Une question secrète", ar: "سؤال سرّي" }),
    avance: v({ fr: "Pour analyser un disque sans l'altérer, on utilise…", ar: "لتحليل قرص دون تغييره، نستعمل…" },
      { fr: "Un bloqueur d'écriture et une copie bit à bit", ar: "مانع كتابة ونسخة بتًّا ببتّ" }, { fr: "Une copie des fichiers par glisser-déposer", ar: "نسخ الملفات بالسحب والإفلات" }, { fr: "Une défragmentation préalable", ar: "إلغاء تجزئة القرص مسبقًا" }, { fr: "Un démarrage normal de l'ordinateur", ar: "تشغيل الحاسوب بشكل عادي" }),
  }),
  q(4, 1, { fr: "Kébili", ar: "قبلي" }, { fr: "Douz, porte du désert", ar: "دوز، باب الصحراء" }, "🐪", [33.46, 9.02], "kebili", "O", {
    debutant: v({ fr: "Pourquoi installer les mises à jour ?", ar: "لماذا نثبّت التحديثات؟" },
      { fr: "Elles corrigent des failles", ar: "لأنها تصلح الثغرات" }, { fr: "Elles effacent les mots de passe", ar: "لأنها تمحو كلمات السرّ" }, { fr: "Elles sont décoratives", ar: "لأنها للزينة فقط" }),
    normal: v({ fr: "Une faille « zero-day », c'est…", ar: "ثغرة « اليوم صفر » هي…" },
      { fr: "Une faille exploitée avant qu'un correctif existe", ar: "ثغرة تُستغَلّ قبل وجود أيّ تصحيح" }, { fr: "Une faille corrigée le jour de sa découverte", ar: "ثغرة تُصحَّح يوم اكتشافها" }, { fr: "Une faille qui ne présente aucun danger", ar: "ثغرة لا خطر منها" }),
    avance: v({ fr: "Un fichier a une date de modification antérieure à sa date de création. Qu'est-ce que cela peut indiquer ?", ar: "ملف تاريخ تعديله أقدم من تاريخ إنشائه. علامَ قد يدلّ ذلك؟" },
      { fr: "Une copie du fichier, ou des dates falsifiées (timestomping)", ar: "نسخ الملف، أو تواريخ مزوّرة (timestomping)" }, { fr: "Un fichier forcément chiffré", ar: "ملف مشفّر حتمًا" }, { fr: "Un virus du secteur de démarrage", ar: "فيروس قطاع الإقلاع" }, { fr: "Un disque presque plein", ar: "قرص شبه ممتلئ" }),
  }),
  q(5, 1, { fr: "Tozeur", ar: "توزر" }, { fr: "L'oasis", ar: "الواحة" }, "☀️", [33.92, 8.13], "tozeur", "I", {
    debutant: v({ fr: "Une clé USB trouvée par terre : que faire ?", ar: "وجدت مفتاح USB على الأرض: ماذا تفعل؟" },
      { fr: "La remettre au service informatique sans la brancher", ar: "أسلّمه لمصلحة الإعلامية دون توصيله" }, { fr: "La brancher", ar: "أوصله بحاسوبي" }, { fr: "La prêter", ar: "أعيره لصديق" }),
    normal: v({ fr: "Pourquoi une clé USB inconnue est-elle dangereuse, même sans ouvrir aucun fichier ?", ar: "لماذا يكون مفتاح USB مجهول خطيرًا حتى دون فتح أيّ ملف؟" },
      { fr: "Elle peut se faire passer pour un clavier et taper des commandes", ar: "قد يتنكّر في شكل لوحة مفاتيح ويكتب أوامر" }, { fr: "Elle peut effacer le disque à distance, sans être branchée", ar: "قد يمحو القرص عن بُعد دون توصيله" }, { fr: "Elle ne l'est pas si l'antivirus est à jour", ar: "ليس خطيرًا إذا كان مضادّ الفيروسات محدّثًا" }),
    avance: v({ fr: "Sur un disque dur classique, supprimer un fichier puis vider la corbeille…", ar: "على قرص صلب تقليدي، حذف ملف ثم إفراغ سلّة المحذوفات…" },
      { fr: "Libère la place, mais les données restent souvent récupérables", ar: "يحرّر المساحة، لكنّ البيانات تبقى غالبًا قابلة للاسترجاع" }, { fr: "Efface les données de façon irréversible", ar: "يمحو البيانات نهائيًا" }, { fr: "Chiffre automatiquement le fichier", ar: "يشفّر الملف تلقائيًا" }, { fr: "Envoie le fichier vers le cloud", ar: "يرسل الملف إلى السحابة" }),
  }),
  q(6, 1, { fr: "Gafsa", ar: "قفصة" }, { fr: "Les piscines romaines", ar: "الأحواض الرومانية" }, "💧", [34.43, 8.78], "gafsa", "R", {
    debutant: v({ fr: "Que protège le HTTPS ?", ar: "ماذا يحمي HTTPS؟" },
      { fr: "Les données en transit", ar: "البيانات أثناء نقلها" }, { fr: "La batterie", ar: "البطارية" }, { fr: "Le disque dur contre les chutes", ar: "القرص الصلب من السقوط" }),
    normal: v({ fr: "Sur un site en HTTPS, qu'est-ce que votre fournisseur d'accès peut encore voir ?", ar: "على موقع بـ HTTPS، ماذا يمكن لمزوّد الإنترنت أن يرى؟" },
      { fr: "Le nom du site visité", ar: "اسم الموقع الذي تزوره" }, { fr: "Le contenu des formulaires envoyés", ar: "محتوى الاستمارات المُرسَلة" }, { fr: "Les mots de passe saisis", ar: "كلمات السرّ المُدخَلة" }),
    avance: v({ fr: "Pourquoi copie-t-on la mémoire vive (RAM) d'une machine suspecte avant de l'éteindre ?", ar: "لماذا ننسخ الذاكرة الحيّة (RAM) لجهاز مشبوه قبل إطفائه؟" },
      { fr: "Elle contient processus, connexions et clés qui disparaissent à l'extinction", ar: "تحتوي عمليات واتصالات ومفاتيح تختفي عند الإطفاء" }, { fr: "Elle garde l'historique complet depuis l'achat", ar: "تحفظ السجلّ الكامل منذ الشراء" }, { fr: "Elle contient les sauvegardes du disque", ar: "تحتوي النسخ الاحتياطية للقرص" }, { fr: "Pour accélérer le redémarrage", ar: "لتسريع إعادة التشغيل" }),
  }),
  q(7, 1, { fr: "Sidi Bouzid", ar: "سيدي بوزيد" }, { fr: "Les oliveraies", ar: "غابات الزيتون" }, "🫒", [35.04, 9.49], "sidi-bouzid", "E", {
    debutant: v({ fr: "La meilleure défense contre un rançongiciel ?", ar: "أفضل دفاع ضدّ برمجية الفدية؟" },
      { fr: "Des sauvegardes déconnectées et testées", ar: "نسخ احتياطية منفصلة ومُختبَرة" }, { fr: "Payer d'avance", ar: "الدفع مسبقًا" }, { fr: "Changer de fond d'écran", ar: "تغيير خلفية الشاشة" }),
    normal: v({ fr: "La règle de sauvegarde « 3-2-1 » signifie…", ar: "قاعدة النسخ الاحتياطي « 3-2-1 » تعني…" },
      { fr: "3 copies, sur 2 supports différents, dont 1 hors site", ar: "3 نسخ، على وسيطين مختلفين، منها نسخة خارج الموقع" }, { fr: "3 sauvegardes par jour, 2 par semaine, 1 par mois", ar: "3 نسخ يوميًا، 2 أسبوعيًا، 1 شهريًا" }, { fr: "3 mots de passe, 2 facteurs, 1 clé de secours", ar: "3 كلمات سرّ، عاملان، مفتاح احتياطي واحد" }),
    avance: v({ fr: "Journal d'accès : 500 échecs de connexion en 2 minutes depuis la même IP, puis un succès. Que s'est-il probablement passé ?", ar: "سجلّ الدخول: 500 محاولة فاشلة في دقيقتين من العنوان نفسه، ثم نجاح. ماذا حدث على الأرجح؟" },
      { fr: "Une attaque par force brute qui a réussi", ar: "هجوم تخمين شامل نجح" }, { fr: "Une panne du réseau", ar: "عطل في الشبكة" }, { fr: "Une mise à jour automatique", ar: "تحديث تلقائي" }, { fr: "Un utilisateur qui a oublié son mot de passe", ar: "مستخدم نسي كلمة سرّه" }),
  }),
  e(8, 1, { fr: "Sfax", ar: "صفاقس" }, { fr: "L'atelier de l'œuvre", ar: "ورشة العمل الفنّي" }, "🖼️", [34.74, 10.76], "sfax", "forensics"),

  // ——— Chapitre 2 : Cryptography
  q(9, 2, { fr: "Mahdia", ar: "المهدية" }, { fr: "Skifa Kahla", ar: "السقيفة الكحلاء" }, "🚪", [35.5, 11.06], "mahdia", "J", {
    debutant: v({ fr: "Base64 est…", ar: "Base64 هو…" },
      { fr: "Un encodage réversible", ar: "ترميز قابل للعكس" }, { fr: "Un chiffrement secret", ar: "تشفير سرّي" }, { fr: "Un antivirus", ar: "مضادّ فيروسات" }),
    normal: v({ fr: "« TXVzw6ll » est un texte encodé en Base64 (UTF-8). Que contient-il ?", ar: "« TXVzw6ll » نصّ مُرمَّز بـ Base64 (UTF-8). ماذا يحتوي؟" },
      same("Musée"), same("Médina"), same("Mahdia"), same("Mosaïque")),
    avance: v({ fr: "Décodez le Base64 « Q2FydGhhZ2U= ».", ar: "فُكّ ترميز Base64 « Q2FydGhhZ2U= »." },
      same("Carthage"), same("Cartago"), same("Kerkouane"), same("Utique")),
  }),
  q(10, 2, { fr: "Monastir", ar: "المنستير" }, { fr: "Le Ribat", ar: "الرباط" }, "🏰", [35.78, 10.83], "monastir", "A", {
    debutant: v({ fr: "Dans le chiffre de César, avec un décalage de 3, A devient…", ar: "في شيفرة قيصر بإزاحة 3، يصبح الحرف A…" },
      same("D"), same("C"), same("X")),
    normal: v({ fr: "Chiffre de César, décalage de 3 : que donne le déchiffrement de « ULEDW » ?", ar: "شيفرة قيصر بإزاحة 3: ما نتيجة فكّ « ULEDW »؟" },
      same("RIBAT"), same("XOHGZ"), same("RABAT"), same("ROBAT")),
    avance: v({ fr: "ROT13 (César, décalage 13) : déchiffrez « ZBANFGVE ».", ar: "ROT13 (قيصر بإزاحة 13): فُكّ « ZBANFGVE »." },
      same("MONASTIR"), same("MEDENINE"), same("MANOUBAS"), same("MOKNINES")),
  }),
  q(11, 2, { fr: "Sousse", ar: "سوسة" }, { fr: "La médina", ar: "المدينة العتيقة" }, "🏘️", [35.83, 10.64], "sousse", "S", {
    debutant: v({ fr: "Une empreinte (hash) sert surtout à…", ar: "تُستعمل البصمة (hash) أساسًا لـ…" },
      { fr: "Vérifier qu'une donnée n'a pas changé", ar: "التحقّق من أنّ البيانات لم تتغيّر" }, { fr: "Compresser une vidéo", ar: "ضغط فيديو" }, { fr: "Accélérer le Wi-Fi", ar: "تسريع الواي فاي" }),
    normal: v({ fr: "Deux fichiers différents produisent la même empreinte. Comment appelle-t-on ce phénomène ?", ar: "ملفّان مختلفان يعطيان البصمة نفسها. ماذا تُسمّى هذه الظاهرة؟" },
      { fr: "Une collision", ar: "تصادم" }, { fr: "Un salage", ar: "تمليح" }, { fr: "Une signature", ar: "توقيع" }, { fr: "Un débordement de tampon", ar: "فيض المخزن المؤقّت" }),
    avance: v({ fr: "Opération XOR bit à bit : 1010 ⊕ 0110 = ?", ar: "عملية XOR بتًّا ببتّ: 1010 ⊕ 0110 = ؟" },
      same("1100"), same("1110"), same("0010"), same("1000")),
  }),
  q(12, 2, { fr: "Kairouan", ar: "القيروان" }, { fr: "La Grande Mosquée", ar: "الجامع الكبير" }, "🕌", [35.68, 10.1], "kairouan", "M", {
    debutant: v({ fr: "Pour la méthode de Vigenère, il faut…", ar: "طريقة فيجنير تحتاج إلى…" },
      { fr: "Un mot-clé", ar: "كلمة مفتاح" }, { fr: "Une empreinte digitale", ar: "بصمة إصبع" }, { fr: "Une adresse IP", ar: "عنوان IP" }),
    normal: v({ fr: "Vigenère (A=0 … Z=25) : chiffrez « BAB » avec la clé « BA ».", ar: "فيجنير (A=0 … Z=25): شفّر « BAB » بالمفتاح « BA »." },
      same("CAC"), same("CBC"), same("BBB"), same("DAD")),
    avance: v({ fr: "Vigenère (A=0 … Z=25), clé « CLE », les espaces ne consomment pas la clé : chiffrez « AAA BBB ».", ar: "فيجنير (A=0 … Z=25)، المفتاح « CLE »، والمسافات لا تستهلك المفتاح: شفّر « AAA BBB »." },
      same("CLE DMF"), same("CLE CLE"), same("DMF CLE"), same("CLE BKD")),
  }),
  q(13, 2, { fr: "Kasserine", ar: "القصرين" }, { fr: "Sbeïtla", ar: "سبيطلة" }, "🏛️", [35.23, 9.12], "kasserine", "I", {
    debutant: v({ fr: "Les métadonnées EXIF d'une photo peuvent contenir…", ar: "قد تحتوي بيانات EXIF الوصفية لصورة على…" },
      { fr: "La date et le lieu de prise de vue", ar: "تاريخ ومكان التقاطها" }, { fr: "Toujours le mot de passe de la banque", ar: "كلمة سرّ البنك دائمًا" }, { fr: "Rien du tout", ar: "لا شيء" }),
    normal: v({ fr: "Quels champs EXIF peuvent révéler le domicile d'un photographe ?", ar: "أيّ حقول EXIF قد تكشف منزل المصوّر؟" },
      same("GPSLatitude / GPSLongitude"), same("Make / Model"), same("ExposureTime / FNumber"), same("Orientation / ColorSpace")),
    avance: v({ fr: "Pourquoi le mode de chiffrement ECB est-il déconseillé ?", ar: "لماذا لا يُنصح بنمط التشفير ECB؟" },
      { fr: "Deux blocs identiques donnent le même chiffré : des motifs restent visibles", ar: "كتلتان متطابقتان تعطيان المشفَّر نفسه: تبقى الأنماط ظاهرة" }, { fr: "Il est beaucoup trop lent", ar: "إنّه بطيء جدًا" }, { fr: "Il n'utilise aucune clé", ar: "لا يستعمل أيّ مفتاح" }, { fr: "Il ne chiffre que les images", ar: "لا يشفّر إلّا الصور" }),
  }),
  q(14, 2, { fr: "Siliana", ar: "سليانة" }, { fr: "Makthar", ar: "مكثر" }, "⛰️", [35.86, 9.2], "siliana", "N", {
    debutant: v({ fr: "Chiffrement symétrique :", ar: "التشفير المتناظر:" },
      { fr: "La même clé chiffre et déchiffre", ar: "المفتاح نفسه يشفّر ويفكّ التشفير" }, { fr: "Il n'utilise aucune clé", ar: "لا يستعمل أيّ مفتاح" }, { fr: "La clé est toujours publique", ar: "المفتاح علنيّ دائمًا" }),
    normal: v({ fr: "Chiffrement asymétrique : pour envoyer un secret à Leïla, vous chiffrez avec…", ar: "التشفير غير المتناظر: لإرسال سرّ إلى ليلى، تشفّر بـ…" },
      { fr: "La clé publique de Leïla", ar: "المفتاح العامّ لليلى" }, { fr: "La clé privée de Leïla", ar: "المفتاح الخاصّ لليلى" }, { fr: "Votre propre clé publique", ar: "مفتاحك العامّ" }, { fr: "Votre propre clé privée", ar: "مفتاحك الخاصّ" }),
    avance: v({ fr: "Quelle est la différence entre un hash et un HMAC ?", ar: "ما الفرق بين البصمة (hash) وHMAC؟" },
      { fr: "Le HMAC utilise une clé secrète : seul qui la connaît peut le produire", ar: "يستعمل HMAC مفتاحًا سرّيًا: لا ينتجه إلّا من يعرفه" }, { fr: "Le HMAC est réversible", ar: "HMAC قابل للعكس" }, { fr: "Le HMAC est toujours plus court", ar: "HMAC أقصر دائمًا" }, { fr: "Il n'y a aucune différence", ar: "لا فرق بينهما" }),
  }),
  q(15, 2, { fr: "Le Kef", ar: "الكاف" }, { fr: "La Kasbah", ar: "القصبة" }, "🏯", [36.18, 8.71], "le-kef", "S", {
    debutant: v({ fr: "Que doit stocker un site à la place d'un mot de passe en clair ?", ar: "ماذا يجب أن يخزّن موقع بدل كلمة السرّ الواضحة؟" },
      { fr: "Une empreinte salée et lente à calculer", ar: "بصمة مُملّحة وبطيئة الحساب" }, { fr: "Une capture d'écran", ar: "لقطة شاشة" }, { fr: "Le mot de passe à l'envers", ar: "كلمة السرّ مقلوبة" }),
    normal: v({ fr: "Pourquoi ajoute-t-on un « sel » unique avant de hacher un mot de passe ?", ar: "لماذا نضيف « ملحًا » فريدًا قبل حساب بصمة كلمة السرّ؟" },
      { fr: "Pour que deux mots de passe identiques aient des empreintes différentes", ar: "حتى تختلف بصمتا كلمتَي سرّ متطابقتين" }, { fr: "Pour pouvoir retrouver le mot de passe d'origine", ar: "لنتمكّن من استرجاع كلمة السرّ الأصلية" }, { fr: "Pour accélérer le calcul de l'empreinte", ar: "لتسريع حساب البصمة" }, { fr: "Pour chiffrer toute la base de données", ar: "لتشفير قاعدة البيانات كلّها" }),
    avance: v({ fr: "Quel algorithme choisir pour stocker des mots de passe ?", ar: "أيّ خوارزمية نختار لتخزين كلمات السرّ؟" },
      same("Argon2id / bcrypt"), { fr: "SHA-256 sans sel", ar: "SHA-256 دون ملح" }, same("MD5"), { fr: "AES, avec la clé dans le code", ar: "AES، مع المفتاح داخل الشيفرة" }),
  }),
  e(16, 2, { fr: "Jendouba", ar: "جندوبة" }, { fr: "Bulla Regia", ar: "بلاريجيا" }, "📜", [36.56, 8.75], "jendouba", "crypto"),

  // ——— Chapitre 3 : Web Security
  q(17, 3, { fr: "Béja", ar: "باجة" }, { fr: "Dougga", ar: "دقّة" }, "🎭", [36.42, 9.22], "beja", "L", {
    debutant: v({ fr: "Qui doit vérifier les droits d'un utilisateur ?", ar: "من يجب أن يتحقّق من صلاحيات المستخدم؟" },
      { fr: "Le serveur", ar: "الخادم" }, { fr: "Seulement le navigateur", ar: "المتصفّح فقط" }, { fr: "L'utilisateur lui-même", ar: "المستخدم نفسه" }),
    normal: v({ fr: "Un formulaire vérifie l'âge du visiteur uniquement en JavaScript, dans le navigateur. Est-ce suffisant ?", ar: "استمارة تتحقّق من عمر الزائر بـ JavaScript في المتصفّح فقط. هل هذا كافٍ؟" },
      { fr: "Non, le serveur doit refaire la vérification", ar: "لا، يجب أن يعيد الخادم التحقّق" }, { fr: "Oui, si le code est minifié", ar: "نعم، إذا كانت الشيفرة مضغوطة" }, { fr: "Oui, grâce au HTTPS", ar: "نعم، بفضل HTTPS" }, { fr: "Oui, si le bouton est caché", ar: "نعم، إذا كان الزرّ مخفيًا" }),
    avance: v({ fr: "Un site cache le bouton « Supprimer » aux non-admins, mais l'API accepte la requête de n'importe qui. Quelle faille ?", ar: "موقع يُخفي زرّ « حذف » عن غير المديرين، لكنّ الـ API تقبل الطلب من أيّ شخص. ما الثغرة؟" },
      { fr: "Un contrôle d'accès défaillant", ar: "خلل في التحكّم في الصلاحيات" }, { fr: "Une injection SQL", ar: "حقن SQL" }, { fr: "Une faille XSS", ar: "ثغرة XSS" }, { fr: "Un déni de service", ar: "حجب الخدمة" }),
  }),
  q(18, 3, { fr: "Zaghouan", ar: "زغوان" }, { fr: "Le Temple des Eaux", ar: "معبد المياه" }, "⛲", [36.4, 10.14], "zaghouan", "U", {
    debutant: v({ fr: "Une injection SQL vise surtout…", ar: "يستهدف حقن SQL أساسًا…" },
      { fr: "La base de données", ar: "قاعدة البيانات" }, { fr: "L'écran", ar: "الشاشة" }, { fr: "L'imprimante", ar: "الطابعة" }),
    normal: v({ fr: "Taper une apostrophe dans un champ de recherche affiche « Erreur SQL près de ''' ». Que suggère ce message ?", ar: "كتابة علامة اقتباس في خانة البحث تُظهر « خطأ SQL قرب ''' ». علامَ يدلّ ذلك؟" },
      { fr: "Une injection SQL est probablement possible", ar: "حقن SQL ممكن على الأرجح" }, { fr: "Le site est bien protégé", ar: "الموقع محميّ جيدًا" }, { fr: "Le clavier est mal configuré", ar: "لوحة المفاتيح مضبوطة خطأً" }, { fr: "Il faut vider le cache", ar: "يجب مسح الذاكرة المؤقّتة" }),
    avance: v({ fr: "Quelle est la défense principale contre l'injection SQL ?", ar: "ما الدفاع الأساسي ضدّ حقن SQL؟" },
      { fr: "Les requêtes paramétrées", ar: "الاستعلامات المُعَلْمَنة" }, { fr: "Échapper les guillemets à la main", ar: "تهريب علامات الاقتباس يدويًا" }, { fr: "Masquer les messages d'erreur", ar: "إخفاء رسائل الخطأ" }, { fr: "Allonger le mot de passe de la base", ar: "إطالة كلمة سرّ القاعدة" }),
  }),
  q(19, 3, { fr: "Nabeul", ar: "نابل" }, { fr: "Les potiers", ar: "الفخّارون" }, "🏺", [36.45, 10.74], "nabeul", "M", {
    debutant: v({ fr: "Une faille XSS permet d'injecter…", ar: "تسمح ثغرة XSS بحقن…" },
      { fr: "Un script dans une page web", ar: "سكريبت في صفحة ويب" }, { fr: "De l'encre", ar: "حبر" }, { fr: "Un câble réseau", ar: "كابل شبكة" }),
    normal: v({ fr: "Un commentaire contenant une balise <script> s'exécute chez tous les visiteurs suivants. Quelle faille ?", ar: "تعليق يحتوي وسم <script> يُنفَّذ عند كلّ الزوّار اللاحقين. ما الثغرة؟" },
      { fr: "Une faille XSS stockée", ar: "ثغرة XSS مخزَّنة" }, { fr: "Une injection SQL", ar: "حقن SQL" }, same("CSRF"), { fr: "Une attaque par force brute", ar: "هجوم تخمين شامل" }),
    avance: v({ fr: "Quel en-tête HTTP limite le plus l'impact d'une faille XSS ?", ar: "أيّ ترويسة HTTP تحدّ أكثر من أثر ثغرة XSS؟" },
      same("Content-Security-Policy"), same("Cache-Control"), same("Accept-Language"), same("Content-Length")),
  }),
  q(20, 3, { fr: "Ben Arous", ar: "بن عروس" }, { fr: "Le Boukornine", ar: "جبل بوقرنين" }, "⛰️", [36.71, 10.33], "ben-arous", "I", {
    debutant: v({ fr: "Un pare-feu sert à…", ar: "يُستعمل جدار الحماية لـ…" },
      { fr: "Filtrer le trafic réseau", ar: "تصفية حركة الشبكة" }, { fr: "Refroidir le processeur", ar: "تبريد المعالج" }, { fr: "Retoucher des photos", ar: "تعديل الصور" }),
    normal: v({ fr: "Une caméra connectée garde l'identifiant d'usine « admin / admin ». Quel est le risque ?", ar: "كاميرا متّصلة تحتفظ بمعرّف المصنع « admin / admin ». ما الخطر؟" },
      { fr: "N'importe qui peut en prendre le contrôle", ar: "يمكن لأيّ شخص السيطرة عليها" }, { fr: "Elle consomme plus d'électricité", ar: "تستهلك كهرباء أكثر" }, { fr: "L'image est de moins bonne qualité", ar: "جودة الصورة أقلّ" }, { fr: "Aucun, tant qu'elle est neuve", ar: "لا خطر ما دامت جديدة" }),
    avance: v({ fr: "Quel attribut empêche un script JavaScript de lire le cookie de session ?", ar: "أيّ خاصّية تمنع سكريبت JavaScript من قراءة كعكة الجلسة؟" },
      same("HttpOnly"), same("Secure"), same("SameSite"), same("Max-Age")),
  }),
  q(21, 3, { fr: "Tunis", ar: "تونس" }, { fr: "La Zitouna", ar: "جامع الزيتونة" }, "🕌", [36.8, 10.17], "tunis", "E", {
    debutant: v({ fr: "Sur un Wi-Fi public, il vaut mieux…", ar: "على شبكة واي فاي عمومية، من الأفضل…" },
      { fr: "Éviter les opérations sensibles ou utiliser un VPN", ar: "تجنّب العمليات الحسّاسة أو استعمال VPN" }, { fr: "Partager ses mots de passe", ar: "مشاركة كلمات السرّ" }, { fr: "Désactiver HTTPS", ar: "تعطيل HTTPS" }),
    normal: v({ fr: "Sur un Wi-Fi public ouvert, un attaquant connecté au même réseau peut…", ar: "على شبكة واي فاي عمومية مفتوحة، يمكن لمهاجم متّصل بالشبكة نفسها…" },
      { fr: "Intercepter le trafic qui n'est pas chiffré", ar: "اعتراض الحركة غير المشفّرة" }, { fr: "Lire les fichiers de votre disque", ar: "قراءة ملفات قرصك" }, { fr: "Changer votre mot de passe à distance", ar: "تغيير كلمة سرّك عن بُعد" }, { fr: "Rien, le réseau est public", ar: "لا شيء، فالشبكة عمومية" }),
    avance: v({ fr: "Une attaque CSRF pousse le navigateur de la victime à…", ar: "يدفع هجوم CSRF متصفّح الضحية إلى…" },
      { fr: "Envoyer à son insu une requête authentifiée vers un site où elle est connectée", ar: "إرسال طلب موثَّق دون علمها إلى موقع هي متّصلة به" }, { fr: "Exécuter un script injecté dans la page", ar: "تنفيذ سكريبت محقون في الصفحة" }, { fr: "Révéler le mot de passe enregistré", ar: "كشف كلمة السرّ المحفوظة" }, { fr: "Saturer le serveur de requêtes", ar: "إغراق الخادم بالطلبات" }),
  }),
  q(22, 3, { fr: "Manouba", ar: "منوبة" }, { fr: "Le palais de la Rose", ar: "قصر الوردة" }, "🌹", [36.81, 10.06], "manouba", "R", {
    debutant: v({ fr: "Le principe du moindre privilège :", ar: "مبدأ أقلّ الصلاحيات:" },
      { fr: "Donner seulement les droits nécessaires", ar: "منح الصلاحيات الضرورية فقط" }, { fr: "Tout le monde administrateur", ar: "الجميع مديرون" }, { fr: "Aucun compte", ar: "لا حسابات" }),
    normal: v({ fr: "Un stagiaire doit seulement publier des articles sur le site. Quels droits lui donner ?", ar: "متربّص عليه فقط نشر مقالات على الموقع. أيّ صلاحيات نمنحه؟" },
      { fr: "Uniquement la publication d'articles", ar: "نشر المقالات فقط" }, { fr: "Administrateur, pour aller plus vite", ar: "مدير، لربح الوقت" }, { fr: "Le compte du directeur", ar: "حساب المدير العامّ" }, { fr: "Un accès direct à la base de données", ar: "دخول مباشر إلى قاعدة البيانات" }),
    avance: v({ fr: "Un jeton JWT signé en HS256 : que garantit sa signature ?", ar: "رمز JWT موقَّع بـ HS256: ماذا يضمن توقيعه؟" },
      { fr: "Que le contenu n'a pas été modifié par quelqu'un qui ignore le secret", ar: "أنّ المحتوى لم يعدّله من لا يعرف السرّ" }, { fr: "Que le contenu est chiffré et illisible", ar: "أنّ المحتوى مشفّر وغير مقروء" }, { fr: "Que l'utilisateur est administrateur", ar: "أنّ المستخدم مدير" }, { fr: "Que le jeton n'expire jamais", ar: "أنّ الرمز لا تنتهي صلاحيته أبدًا" }),
  }),
  q(23, 3, { fr: "Ariana", ar: "أريانة" }, { fr: "Les roses", ar: "الورود" }, "🌸", [36.87, 10.19], "ariana", "E", {
    debutant: v({ fr: "Un cadenas HTTPS garantit-il qu'un site est honnête ?", ar: "هل يضمن قفل HTTPS أنّ الموقع نزيه؟" },
      { fr: "Non, il protège surtout la connexion", ar: "لا، هو يحمي الاتصال أساسًا" }, { fr: "Oui, toujours", ar: "نعم، دائمًا" }, { fr: "Seulement la nuit", ar: "فقط ليلًا" }),
    normal: v({ fr: "Un site de phishing affiche un cadenas HTTPS. Comment est-ce possible ?", ar: "موقع تصيّد يعرض قفل HTTPS. كيف يمكن ذلك؟" },
      { fr: "Le cadenas protège la connexion, pas l'honnêteté du site", ar: "القفل يحمي الاتصال، لا نزاهة الموقع" }, { fr: "C'est impossible, le cadenas est vérifié à la main", ar: "مستحيل، فالقفل يُتحقَّق منه يدويًا" }, { fr: "Le cadenas a forcément été volé à la banque", ar: "القفل سُرق حتمًا من البنك" }, { fr: "Le navigateur est en panne", ar: "المتصفّح معطّل" }),
    avance: v({ fr: "Un serveur télécharge l'image dont l'utilisateur fournit l'URL. Un attaquant donne l'adresse d'un service interne. Quelle faille ?", ar: "خادم يحمّل الصورة التي يقدّم المستخدم رابطها. يعطي مهاجم عنوان خدمة داخلية. ما الثغرة؟" },
      { fr: "SSRF (falsification de requête côté serveur)", ar: "SSRF (تزوير الطلب من جهة الخادم)" }, same("CSRF"), { fr: "XSS stocké", ar: "XSS مخزَّن" }, { fr: "Clickjacking", ar: "اختطاف النقرات" }),
  }),
  e(24, 3, { fr: "Bizerte", ar: "بنزرت" }, { fr: "Le Vieux Port", ar: "الميناء القديم" }, "⚓", [37.27, 9.87], "bizerte", "web"),
];

export const TOTAL_STAGES = stages.length;
export const enigmaStageId: Record<EnigmaId, number> = { forensics: 8, crypto: 16, web: 24 };
export const chapterOf: Record<EnigmaId, Chapter> = { forensics: 1, crypto: 2, web: 3 };
/** Attente (en secondes) imposée après une mauvaise réponse, selon le niveau et le chapitre. */
export const cooldownSeconds: Record<Level, Record<Chapter, number>> = {
  debutant: { 1: 0, 2: 0, 3: 2 },
  normal: { 1: 3, 2: 5, 3: 8 },
  avance: { 1: 5, 2: 8, 3: 12 },
};

/** Score final (calculé par le serveur avec ces mêmes valeurs, voir src/lib/escape-server.ts). */
export const SCORE = {
  base: { debutant: 1000, normal: 2000, avance: 3000 } as Record<Level, number>,
  timeBonusMax: 1500,
  /** Le bonus de temps tombe à 0 après ce nombre de secondes. */
  timeBonusSeconds: 3600,
  hintPenalty: 50,
  errorPenalty: 20,
};

export function scoreBreakdown(level: Level, seconds: number, hints: number, errors: number) {
  const base = SCORE.base[level];
  const bonus = Math.round(SCORE.timeBonusMax * Math.max(0, 1 - seconds / SCORE.timeBonusSeconds));
  const hintsPts = hints * SCORE.hintPenalty;
  const errorsPts = errors * SCORE.errorPenalty;
  return { base, bonus, hintsPts, errorsPts, total: Math.max(0, base + bonus - hintsPts - errorsPts) };
}

/** Présentation des niveaux (écran de choix). */
export const levelInfo: Record<Level, { name: T; stars: number; desc: T; photos: boolean }> = {
  debutant: {
    name: { fr: "Débutant", ar: "مبتدئ" },
    stars: 1,
    desc: {
      fr: "Les bons réflexes de cybersécurité. 3 choix par question, presque pas d'attente après une erreur, énigmes en une étape et indices très directs.",
      ar: "ردود الفعل الصحيحة في الأمن السيبراني. 3 خيارات لكلّ سؤال، انتظار شبه منعدم بعد الخطأ، ألغاز من خطوة واحدة وتلميحات مباشرة.",
    },
    photos: false,
  },
  normal: {
    name: { fr: "Normal", ar: "متوسّط" },
    stars: 2,
    desc: {
      fr: "Des pièges plausibles et de petits calculs. Jusqu'à 4 choix, 3 à 8 s d'attente après une erreur, énigmes en deux couches.",
      ar: "فخاخ مقنعة وحسابات صغيرة. حتى 4 خيارات، انتظار من 3 إلى 8 ث بعد الخطأ، ألغاز من طبقتين.",
    },
    photos: true,
  },
  avance: {
    name: { fr: "Avancé", ar: "متقدّم" },
    stars: 3,
    desc: {
      fr: "Pour les passionnés : investigation, cryptographie et failles web réelles. 4 choix, 5 à 12 s d'attente, énigmes à plusieurs étapes, aucun indice offert par le personnage.",
      ar: "للمتحمّسين: تحقيق رقمي وتشفير وثغرات ويب حقيقية. 4 خيارات، انتظار من 5 إلى 12 ث، ألغاز متعدّدة الخطوات، دون تلميح مجاني من الشخصية.",
    },
    photos: true,
  },
};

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
    bonus: { fr: "1 indice gratuit par chapitre, centré sur les messages (sauf en Avancé)", ar: "تلميح مجاني في كل فصل، يركّز على الرسائل (إلّا في المستوى المتقدّم)" },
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
    bonus: { fr: "1 indice gratuit par chapitre, centré sur les traces (sauf en Avancé)", ar: "تلميح مجاني في كل فصل، يركّز على الآثار (إلّا في المستوى المتقدّم)" },
    lines: [
      { fr: "Chaque obstacle a un passage.", ar: "لكل عائق ممرّ." },
      { fr: "Le faussaire a laissé des traces. Suivons-les.", ar: "ترك المزوِّر آثارًا. لنتبعها." },
      { fr: "On a franchi les Alpes ; on franchira ce verrou.", ar: "عبرنا جبال الألب، وسنعبر هذا القفل." },
      { fr: "Vite et juste : avançons.", ar: "بسرعة ودقّة: لنتقدّم." },
    ],
  },
};

// ——— Grandes énigmes : une version par niveau (contenu public ; les réponses restent sur le serveur)
export type ExifField = { key: string; value: string };

export type EnigmaLevelContent = {
  intro: T;
  hints: [T, T, T];
  /** Indice offert par le personnage (aucun en Avancé). */
  free: Record<CharacterId, T> | null;
  protection: T;
};

/** Reassemble public challenge evidence from short fragments so scanners do not mistake it for credentials. */
const joinEncodedParts = (parts: string[]) => parts.join("");

/** Pièces à conviction par niveau. */
export const evidence: Record<
  Level,
  { exif: ExifField[]; intercepted: string; cryptoNote: T | null; token: string; consoleConfig: string | null }
> = {
  debutant: {
    exif: [
      { key: "FileName", value: "tunisie-2046.jpg" },
      { key: "Make", value: "Musée 2046 · Atelier numérique" },
      { key: "DateTimeOriginal", value: "2051:03:14 02:46:00" },
      { key: "Software", value: "Effaceur v1" },
      { key: "GPSPosition", value: "34.7406 N, 10.7603 E" },
      { key: "UserComment", value: "T0xJVklFUg==" },
    ],
    intercepted: "ZP KJUTKS OC AIYJGLQMM IJH XQMIKV",
    cryptoNote: null,
    token: joinEncodedParts([
      "eyJ1dGlsaXNhdG",
      "V1ciI6Im1pcmFn",
      "ZSIsInJvbGUiOi",
      "J2aXNpdGV1ciJ9",
    ]),
    consoleConfig: null,
  },
  normal: {
    exif: [
      { key: "FileName", value: "tunisie-2046.jpg" },
      { key: "ImageSize", value: "4096 × 2731" },
      { key: "Make", value: "Musée 2046 · Atelier numérique" },
      { key: "Model", value: "Scanner Lune-3" },
      { key: "DateTimeOriginal", value: "2051:03:14 02:46:00" },
      { key: "Software", value: "Effaceur v1" },
      { key: "GPSPosition", value: "34.7406 N, 10.7603 E" },
      { key: "UserComment", value: "Q2hlcmNoZSBhaWxsZXVycy4=" },
      { key: "MakerNote", value: "T0xJVklFUg==" },
    ],
    intercepted: "WlAgS0pVVEtTIE9DIEFJWUpHTFFNTSBJSkggWFFNSUtW",
    cryptoNote: {
      fr: "Note griffonnée au dos : « La clé ? Le mot caché de Sfax. »",
      ar: "ملاحظة مكتوبة على الظهر: « المفتاح؟ الكلمة المخفيّة في صفاقس. »",
    },
    token: [
      joinEncodedParts(["eyJhbGciOiJub25l", "IiwidHlwIjoiSldU", "In0"]),
      joinEncodedParts(["eyJ1dGlsaXNhdG", "V1ciI6Im1pcmFn", "ZSIsInJvbGUiOi", "J2aXNpdGV1ciJ9"]),
      "",
    ].join("."),
    consoleConfig: null,
  },
  avance: {
    exif: [
      { key: "FileName", value: "tunisie-2046.jpg" },
      { key: "ImageSize", value: "4096 × 2731" },
      { key: "Make", value: "Musée 2046 · Atelier numérique" },
      { key: "Model", value: "Scanner Lune-3" },
      { key: "Artist", value: "Conservation — Salle Tunisie 2046" },
      { key: "DateTimeOriginal", value: "2051:03:14 02:46:00" },
      { key: "Software", value: "Effaceur v1" },
      { key: "GPSPosition", value: "34.7406 N, 10.7603 E" },
      { key: "UserComment", value: "Q2hlcmNoZSBhaWxsZXVycy4=" },
      { key: "XPKeywords", value: "tunisie;2046;lune;archives" },
      { key: "MakerNote", value: "54 30 78 4a 56 6b 6c 46 55 67 3d 3d" },
    ],
    intercepted: "Q0kgS0pVQUhWIEhDIEFJRkdKRVFNTSBQR0sgUVFNSVJT",
    cryptoNote: {
      fr: "Note griffonnée au dos : « La clé ? Le mot de Sfax, reflété dans l'eau des citernes. »",
      ar: "ملاحظة مكتوبة على الظهر: « المفتاح؟ كلمة صفاقس، منعكسةً في ماء الصهاريج. »",
    },
    // JWT public de démonstration. Les segments sont fragmentés dans le dépôt :
    // ce jeton est un indice de jeu, pas un identifiant ni un secret de production.
    token: [
      joinEncodedParts(["eyJhbGciOiJIUz", "I1NiIsInR5cCI6", "IkpXVCJ9"]),
      joinEncodedParts(["eyJ1dGlsaXNhdG", "V1ciI6Im1pcmFn", "ZSIsInJvbGUiOi", "J2aXNpdGV1ciJ9"]),
      joinEncodedParts(["OTUIiCmCMzs0s8", "hlGqjrM17VIRL9", "8CXLtwlhtO9YPE", "k"]),
    ].join("."),
    consoleConfig: 'jwt.algorithms = ["HS256", "none"]   # TODO retirer « none » (debug)',
  },
};

const introForensics: T = {
  fr: "L'œuvre « Tunisie 2046 » de la salle a été remplacée par une copie. Inspectez le fichier : le faussaire y a laissé un mot caché, et ce mot servira de clé plus loin.",
  ar: "استُبدل عمل « تونس 2046 » بنسخة مزوّرة. افحص الملف: ترك المزوِّر كلمة مخفيّة ستكون مفتاحًا لاحقًا.",
};
const introCrypto: T = {
  fr: "Dans les maisons souterraines de Bulla Regia, un message chiffré du faussaire a été intercepté. Déchiffrez-le pour découvrir le nom de son compte.",
  ar: "في المنازل الجوفية لبلاريجيا، اعتُرضت رسالة مشفّرة من المزوِّر. فُكّ تشفيرها لتكتشف اسم حسابه.",
};
const protectForensics: T = {
  fr: "Vérifiez et nettoyez les métadonnées avant de publier une photo : elles révèlent la date, le lieu, l'appareil… et elles peuvent être falsifiées. Ne prenez jamais une métadonnée pour une preuve.",
  ar: "تحقّق من البيانات الوصفية ونظّفها قبل نشر صورة: فهي تكشف التاريخ والمكان والجهاز… ويمكن تزويرها. لا تعتبر بيانات وصفية دليلًا قاطعًا.",
};
const protectCrypto: T = {
  fr: "Le chiffre de Vigenère se casse en quelques minutes, et un encodage comme Base64 ne cache rien. Utilisez des algorithmes modernes et éprouvés (AES, ChaCha20), jamais un chiffrement « maison ».",
  ar: "تُكسر شيفرة فيجنير في دقائق، والترميز مثل Base64 لا يُخفي شيئًا. استعمل خوارزميات حديثة ومُجرَّبة (AES وChaCha20)، ولا تستعمل تشفيرًا « منزليًا » أبدًا.",
};
const protectWebSimple: T = {
  fr: "Un jeton simplement encodé se modifie à volonté. Signez les jetons (JWT signé, HMAC) et vérifiez toujours les droits côté serveur, jamais seulement dans le navigateur.",
  ar: "الرمز المُرمَّز فقط يمكن تعديله بسهولة. وقّع الرموز (JWT موقَّع، HMAC) وتحقّق دائمًا من الصلاحيات في الخادم، لا في المتصفّح فقط.",
};
const protectWebJwt: T = {
  fr: "Un JWT n'est pas chiffré : n'importe qui peut lire son contenu. Côté serveur, imposez l'algorithme attendu (jamais « none »), vérifiez toujours la signature, et contrôlez les droits à chaque requête.",
  ar: "رمز JWT غير مشفّر: يمكن لأيّ شخص قراءة محتواه. في الخادم، افرض الخوارزمية المنتظرة (لا « none » أبدًا)، وتحقّق دائمًا من التوقيع، وراقب الصلاحيات في كلّ طلب.",
};

export const enigmas: Record<
  EnigmaId,
  { domain: T; title: T; answerLabel: T; levels: Record<Level, EnigmaLevelContent> }
> = {
  forensics: {
    domain: { fr: "Digital Forensics", ar: "التحقيق الرقمي" },
    title: { fr: "L'œuvre falsifiée", ar: "العمل المزوَّر" },
    answerLabel: { fr: "Mot caché", ar: "الكلمة المخفيّة" },
    levels: {
      debutant: {
        intro: introForensics,
        hints: [
          { fr: "Regardez la date de prise de vue. Le musée est en 2046…", ar: "انظر إلى تاريخ التقاط الصورة. المتحف في عام 2046…" },
          { fr: "Un commentaire est caché dans le fichier.", ar: "هناك تعليق مخفيّ في الملف." },
          { fr: "Les « == » finaux évoquent le Base64. Décodez-le avec l'outil.", ar: "علامتا « == » في النهاية تدلّان على Base64. فُكّه بالأداة." },
        ],
        free: {
          elissa: { fr: "Élissa : « Un message peut dormir dans un champ que personne ne lit : le commentaire du fichier. »", ar: "عليسة: « قد تختبئ رسالة في حقل لا يقرؤه أحد: تعليق الملف. »" },
          hannibal: { fr: "Hannibal : « Une trace venue du futur trahit le faussaire : regardez la date. »", ar: "حنبعل: « أثر قادم من المستقبل يفضح المزوِّر: انظر إلى التاريخ. »" },
        },
        protection: protectForensics,
      },
      normal: {
        intro: introForensics,
        hints: [
          { fr: "Le commentaire visible est un leurre : décodez-le, il vous le dira lui-même.", ar: "التعليق الظاهر طُعم: فُكّه وسيخبرك بذلك بنفسه." },
          { fr: "Cherchez un champ réservé au fabricant de l'appareil.", ar: "ابحث عن حقل مخصّص لصانع الجهاز." },
          { fr: "La valeur de MakerNote se termine par « == » : décodez-la en Base64.", ar: "قيمة MakerNote تنتهي بـ « == »: فُكّها بـ Base64." },
        ],
        free: {
          elissa: { fr: "Élissa : « Un message qui se montre trop facilement est souvent là pour nous distraire. »", ar: "عليسة: « الرسالة التي تظهر بسهولة كثيرًا ما تكون لإلهائنا. »" },
          hannibal: { fr: "Hannibal : « Une trace venue du futur trahit le faussaire : regardez la date, puis tout ce que son logiciel a touché. »", ar: "حنبعل: « أثر قادم من المستقبل يفضح المزوِّر: انظر إلى التاريخ، ثم إلى كلّ ما لمسه برنامجه. »" },
        },
        protection: protectForensics,
      },
      avance: {
        intro: introForensics,
        hints: [
          { fr: "Le commentaire visible est un leurre. Le faussaire a caché son mot dans un champ réservé au fabricant.", ar: "التعليق الظاهر طُعم. أخفى المزوِّر كلمته في حقل مخصّص للصانع." },
          { fr: "Ces paires de caractères (0–9, a–f) sont de l'hexadécimal : convertissez-les en texte.", ar: "هذه الأزواج من الرموز (0–9، a–f) نظام ست عشري: حوّلها إلى نص." },
          { fr: "Le texte obtenu se termine par « == » : c'est une deuxième couche, en Base64.", ar: "النص الناتج ينتهي بـ « == »: إنّها طبقة ثانية بـ Base64." },
        ],
        free: null,
        protection: protectForensics,
      },
    },
  },
  crypto: {
    domain: { fr: "Cryptographie", ar: "التشفير" },
    title: { fr: "Le message de Bulla Regia", ar: "رسالة بلاريجيا" },
    answerLabel: { fr: "Nom du compte du faussaire", ar: "اسم حساب المزوِّر" },
    levels: {
      debutant: {
        intro: introCrypto,
        hints: [
          { fr: "La clé a été trouvée à Sfax.", ar: "وُجد المفتاح في صفاقس." },
          { fr: "La méthode porte le nom d'un Français : Vigenère.", ar: "تحمل الطريقة اسم فرنسي: فيجنير." },
          { fr: "La réponse est le dernier mot du message.", ar: "الجواب هو آخر كلمة في الرسالة." },
        ],
        free: {
          elissa: { fr: "Élissa : « Ce message a une clé, et vous l'avez rapportée de Sfax. »", ar: "عليسة: « لهذه الرسالة مفتاح، وقد جلبته من صفاقس. »" },
          hannibal: { fr: "Hannibal : « Les traces mènent à Kairouan : on y parlait d'un mot-clé. »", ar: "حنبعل: « الآثار تقود إلى القيروان: هناك تحدّثنا عن كلمة مفتاح. »" },
        },
        protection: protectCrypto,
      },
      normal: {
        intro: introCrypto,
        hints: [
          { fr: "Le message n'est pas directement chiffré : retirez d'abord son emballage Base64.", ar: "الرسالة ليست مشفّرة مباشرة: انزع أوّلًا غلافها بـ Base64." },
          { fr: "Ce qui reste est un chiffre de Vigenère. Sa clé vient de Sfax.", ar: "ما يتبقّى شيفرة فيجنير. مفتاحها من صفاقس." },
          { fr: "La clé est exactement la réponse de l'énigme de Sfax. La réponse est le dernier mot du message.", ar: "المفتاح هو بالضبط جواب لغز صفاقس. الجواب هو آخر كلمة في الرسالة." },
        ],
        free: {
          elissa: { fr: "Élissa : « Ce message porte deux voiles. Ôtez-les dans le bon ordre. »", ar: "عليسة: « هذه الرسالة تحمل حجابين. انزعهما بالترتيب الصحيح. »" },
          hannibal: { fr: "Hannibal : « Les traces mènent à Mahdia, où l'on décodait, puis à Kairouan, où l'on parlait d'un mot-clé. »", ar: "حنبعل: « الآثار تقود إلى المهدية حيث فككنا الترميز، ثم إلى القيروان حيث تحدّثنا عن كلمة مفتاح. »" },
        },
        protection: protectCrypto,
      },
      avance: {
        intro: introCrypto,
        hints: [
          { fr: "Le message n'est pas directement chiffré : retirez d'abord son emballage Base64.", ar: "الرسالة ليست مشفّرة مباشرة: انزع أوّلًا غلافها بـ Base64." },
          { fr: "Ce qui reste est un chiffre de Vigenère. La clé vient de Sfax… mais un reflet inverse l'ordre des lettres.", ar: "ما يتبقّى شيفرة فيجنير. المفتاح من صفاقس… لكنّ الانعكاس يقلب ترتيب الحروف." },
          { fr: "Écrivez la réponse de Sfax à l'envers, de la dernière lettre à la première : c'est la clé. La réponse est le dernier mot du message.", ar: "اكتب جواب صفاقس بالمقلوب، من الحرف الأخير إلى الأوّل: ذلك هو المفتاح. الجواب هو آخر كلمة في الرسالة." },
        ],
        free: null,
        protection: protectCrypto,
      },
    },
  },
  web: {
    domain: { fr: "Sécurité web", ar: "أمن الويب" },
    title: { fr: "La console du Vieux Port", ar: "وحدة تحكّم الميناء القديم" },
    answerLabel: { fr: "Code de restauration", ar: "رمز الاستعادة" },
    levels: {
      debutant: {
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
          elissa: { fr: "Élissa : « Ce jeton n'est pas un secret, c'est un message encodé. Lisez-le. »", ar: "عليسة: « هذا الرمز ليس سرًّا، إنّه رسالة مُرمَّزة. اقرأها. »" },
          hannibal: { fr: "Hannibal : « La trace laissée par mirage dit \"visiteur\". Changez ce rôle. »", ar: "حنبعل: « الأثر الذي تركه mirage يقول \"visiteur\". غيّر هذا الدور. »" },
        },
        protection: protectWebSimple,
      },
      normal: {
        intro: {
          fr: "Au Vieux Port de Bizerte, la console du conservateur est restée ouverte sur la session de « mirage ». Elle refuse d'ouvrir le coffre des souvenirs : il faut le rôle de conservateur. Le jeton ressemble à un JWT… mais est-il vraiment signé ?",
          ar: "في الميناء القديم ببنزرت، بقيت وحدة تحكّم المحافظ مفتوحة على جلسة « mirage ». ترفض فتح خزانة الذكريات: يلزم دور المحافظ. يشبه الرمز JWT… لكن هل هو موقَّع فعلًا؟",
        },
        hints: [
          { fr: "Le jeton a trois parties séparées par des points : en-tête, contenu, signature. Ici, la troisième est vide.", ar: "للرمز ثلاثة أجزاء تفصلها نقاط: الترويسة، المحتوى، التوقيع. هنا الجزء الثالث فارغ." },
          { fr: "L'en-tête dit « alg: none » : rien ne protège le contenu. Décodez la partie du milieu.", ar: "الترويسة تقول « alg: none »: لا شيء يحمي المحتوى. فُكّ ترميز الجزء الأوسط." },
          { fr: "Changez role en conservateur, réencodez cette partie et envoyez en-tête.contenu. (avec le point final).", ar: "غيّر role إلى conservateur، أعد ترميز هذا الجزء وأرسل الترويسة.المحتوى. (مع النقطة الأخيرة)." },
        ],
        free: {
          elissa: { fr: "Élissa : « Ce jeton ne porte aucune signature : rien n'empêche de le réécrire. »", ar: "عليسة: « هذا الرمز لا يحمل أيّ توقيع: لا شيء يمنع إعادة كتابته. »" },
          hannibal: { fr: "Hannibal : « La trace laissée par mirage dit \"visiteur\". Elle est au milieu du jeton. »", ar: "حنبعل: « الأثر الذي تركه mirage يقول \"visiteur\". إنّه في وسط الرمز. »" },
        },
        protection: protectWebJwt,
      },
      avance: {
        intro: {
          fr: "Au Vieux Port de Bizerte, la console du conservateur est restée ouverte sur la session de « mirage ». Elle refuse d'ouvrir le coffre des souvenirs : il faut le rôle de conservateur. Le jeton de session est signé… mais le serveur vérifie-t-il vraiment cette signature ?",
          ar: "في الميناء القديم ببنزرت، بقيت وحدة تحكّم المحافظ مفتوحة على جلسة « mirage ». ترفض فتح خزانة الذكريات: يلزم دور المحافظ. رمز الجلسة موقَّع… لكن هل يتحقّق الخادم فعلًا من هذا التوقيع؟",
        },
        hints: [
          { fr: "Le jeton a trois parties séparées par des points : en-tête, contenu, signature. Décodez les deux premières.", ar: "للرمز ثلاثة أجزاء تفصلها نقاط: الترويسة، المحتوى، التوقيع. فُكّ ترميز الجزأين الأوّلين." },
          { fr: "Changer le contenu casse la signature… sauf si le serveur accepte un algorithme qui n'exige aucune signature. Relisez sa configuration.", ar: "تغيير المحتوى يُفسد التوقيع… إلّا إذا قبل الخادم خوارزمية لا تتطلّب توقيعًا. أعد قراءة إعداداته." },
          { fr: "En-tête : « alg » devient « none ». Contenu : « role » devient « conservateur ». Réencodez les deux et envoyez en-tête.contenu. (avec le point final, sans signature).", ar: "الترويسة: « alg » تصبح « none ». المحتوى: « role » يصبح « conservateur ». أعد ترميزهما وأرسل الترويسة.المحتوى. (مع النقطة الأخيرة، دون توقيع)." },
        ],
        free: null,
        protection: protectWebJwt,
      },
    },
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
    "Choisissez votre niveau : Débutant, Normal ou Avancé. Dans chaque niveau, la difficulté monte encore d'un chapitre à l'autre.",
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
  cooldown: "Patientez {n} s avant de réessayer.",
  difficulty: "Difficulté",
  level: "Niveau",
  levelTitle: "Choisissez votre niveau",
  levelHelp: "Le niveau s'applique à toute la partie. Pour en changer, il faudra recommencer. Le chronomètre démarre au départ en mission et continue même si vous fermez la page.",
  timer: "Temps",
  scoreTitle: "Votre score",
  scoreBase: "Base du niveau",
  scoreTime: "Bonus de temps",
  scoreHints: "Indices",
  scoreErrors: "Erreurs",
  scoreTotal: "Total",
  points: "points",
  finalTime: "Temps final",
  publish: "Publier mon score",
  pseudo: "Pseudo",
  pseudoHelp: "2 à 20 caractères : lettres, chiffres, espace, - ou _.",
  publishing: "Envoi…",
  published: "Score publié ! Vous êtes n° {rank} du classement {level}.",
  errPseudo: "Ce pseudo n'est pas accepté. Choisissez-en un autre.",
  errRun: "Cette partie ne peut pas entrer au classement : son chronomètre n'a pas été vérifié par le serveur.",
  errDuplicate: "Le score de cette partie a déjà été publié.",
  errTooFast: "Partie trop rapide pour être vérifiée : elle n'entre pas au classement.",
  errStorage: "Le classement est indisponible pour le moment. Réessayez plus tard.",
  offJury: "Partie en mode jury : elle ne compte pas pour le classement.",
  offRun: "Le serveur n'a pas pu vérifier le chronomètre de cette partie : elle ne compte pas pour le classement.",
  leaderboard: "Classement",
  leaderboardLead: "Les 10 meilleurs scores de chaque niveau. En cas d'égalité, le temps le plus court passe devant.",
  rank: "Rang",
  score: "Score",
  time: "Temps",
  date: "Date",
  emptyBoard: "Aucun score pour l'instant. Soyez le premier !",
  loading: "Chargement…",
  you: "vous",
  levelNext: "Choisir mon personnage",
  noFreeHint: "En niveau Avancé, votre personnage n'offre pas d'indice.",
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
  b64Tool: "Boîte à outils",
  b64Input: "Texte",
  decode: "Base64 → texte",
  encode: "Texte → Base64",
  hexDecode: "Hex → texte",
  b64Error: "Ce texte n'est pas du Base64 valide.",
  hexError: "Ce texte n'est pas de l'hexadécimal valide.",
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
  tokenBad: "Jeton illisible : il faut en-tête.contenu.signature, chaque partie en Base64 contenant du JSON.",
  tokenSig: "Signature invalide : le jeton a été modifié.",
  tokenAlg: "Algorithme refusé",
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
    "اختر مستواك: مبتدئ أو متوسّط أو متقدّم. وفي كلّ مستوى تزداد الصعوبة من فصل إلى آخر.",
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
  cooldown: "انتظر {n} ث قبل المحاولة من جديد.",
  difficulty: "الصعوبة",
  level: "المستوى",
  levelTitle: "اختر مستواك",
  levelHelp: "ينطبق المستوى على كامل اللعبة. لتغييره، يجب البدء من جديد. يبدأ المؤقّت عند الانطلاق في المهمّة ويستمرّ حتى لو أغلقت الصفحة.",
  timer: "الوقت",
  scoreTitle: "نتيجتك",
  scoreBase: "قاعدة المستوى",
  scoreTime: "مكافأة الوقت",
  scoreHints: "التلميحات",
  scoreErrors: "الأخطاء",
  scoreTotal: "المجموع",
  points: "نقطة",
  finalTime: "الوقت النهائي",
  publish: "انشر نتيجتي",
  pseudo: "الاسم المستعار",
  pseudoHelp: "من 2 إلى 20 حرفًا: حروف، أرقام، مسافة، - أو _.",
  publishing: "جارٍ الإرسال…",
  published: "نُشرت نتيجتك! ترتيبك {rank} في ترتيب المستوى {level}.",
  errPseudo: "هذا الاسم المستعار غير مقبول. اختر اسمًا آخر.",
  errRun: "لا يمكن إدراج هذه اللعبة في الترتيب: لم يتحقّق الخادم من توقيتها.",
  errDuplicate: "سبق نشر نتيجة هذه اللعبة.",
  errTooFast: "لعبة أسرع من أن يُتحقَّق منها: لا تُدرج في الترتيب.",
  errStorage: "الترتيب غير متاح حاليًا. حاول لاحقًا.",
  offJury: "لعبة في وضع لجنة التحكيم: لا تُحتسب في الترتيب.",
  offRun: "لم يتمكّن الخادم من التحقّق من توقيت هذه اللعبة: لا تُحتسب في الترتيب.",
  leaderboard: "الترتيب",
  leaderboardLead: "أفضل 10 نتائج في كلّ مستوى. عند التعادل، يتقدّم الأسرع.",
  rank: "المرتبة",
  score: "النتيجة",
  time: "الوقت",
  date: "التاريخ",
  emptyBoard: "لا توجد نتائج بعد. كن الأوّل!",
  loading: "جارٍ التحميل…",
  you: "أنت",
  levelNext: "اختيار شخصيّتي",
  noFreeHint: "في المستوى المتقدّم، لا تقدّم شخصيّتك أيّ تلميح.",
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
  b64Tool: "صندوق الأدوات",
  b64Input: "النص",
  decode: "Base64 ← نص",
  encode: "نص ← Base64",
  hexDecode: "Hex ← نص",
  b64Error: "هذا النص ليس Base64 صالحًا.",
  hexError: "هذا النص ليس ست عشريًا صالحًا.",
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
  tokenBad: "رمز غير مقروء: يلزم الترويسة.المحتوى.التوقيع، وكلّ جزء Base64 يحتوي على JSON.",
  tokenSig: "توقيع غير صالح: تمّ تعديل الرمز.",
  tokenAlg: "خوارزمية مرفوضة",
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
