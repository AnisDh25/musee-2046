import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AnalyticsPreferences } from "@/components/AnalyticsConsent";
import { isLocale } from "@/i18n/dict";
import { legalConfig, PRIVACY_POLICY_VERSION } from "@/lib/legal-config";

const sections = {
 fr: [
  ["Responsable du traitement et contact", "Le responsable doit être désigné par l’équipe et identifié avant publication définitive. Nom : " + (legalConfig.publisherName ?? "à renseigner via MUSEE_PUBLISHER_NAME") + " ; statut : " + (legalConfig.publisherStatus ?? "à renseigner via MUSEE_PUBLISHER_STATUS") + " ; adresse : " + (legalConfig.publisherAddress ?? "à renseigner via MUSEE_PUBLISHER_ADDRESS") + ". Contact pour les droits et signalements : " + (legalConfig.contactEmail ?? "à renseigner via NEXT_PUBLIC_MUSEE_CONTACT_EMAIL") + "."],
  ["Comptes et authentification", "Certaines fonctions nécessitent un compte. Supabase Auth traite l’e-mail, le mot de passe dans le cadre de son service et les données de session. Le site ne conserve pas le mot de passe en clair dans ses tables applicatives. Le profil contient le nom d’affichage, l’avatar, le rôle et la date de création ; l’adresse e-mail est visible par le propriétaire du compte. Une authentification TOTP peut être activée et est gérée par Supabase Auth."],
  ["Progression et boutique virtuelle", "La progression synchronisée conserve les identifiants des souvenirs restaurés, les étapes terminées du Cyber Escape, le nombre de jetons virtuels et la date de mise à jour. Les achats de la boutique sont des échanges de jetons sans valeur monétaire ; la base conserve l’identifiant de l’article, son coût, la date et le compte. La suppression du compte entraîne la suppression en cascade du profil, de la progression, des achats liés et des signatures associées."],
  ["Livre d’or", "Pour signer le livre d’or, vous devez être connecté et cocher volontairement une case de publication non cochée par défaut. Le site traite le pseudonyme, le message, l’identifiant du compte, la date, le choix de publication, son horodatage et la version de la politique. Le pseudonyme, le texte et la date sont visibles publiquement. Le serveur refuse de publier si les preuves de consentement ne peuvent être enregistrées. Les signatures liées au compte sont supprimées avec lui ; les autres sont supprimées après 12 mois au plus tard."],
  ["Classement Cyber Escape", "Si vous soumettez un score, le site conserve le pseudonyme, le niveau, le score, la durée, le nombre d’indices, le nombre d’erreurs, un identifiant technique de partie et la date. Le pseudonyme et les résultats sont publics ; l’identifiant technique n’est pas affiché. Les scores sont supprimés après 12 mois au plus tard."],
  ["Mesure d’audience facultative", "La mesure est désactivée jusqu’à votre choix explicite « Autoriser ». Une consultation d’une fiche d’exposition enregistre alors uniquement l’identifiant de l’exposition et l’horodatage. Le code applicatif n’ajoute à cette table ni identifiant de compte, ni adresse IP, ni identifiant publicitaire ou de visiteur. Le cookie HttpOnly contient le choix, la version de politique, un identifiant aléatoire de preuve et l’horodatage ; le serveur vérifie la preuve correspondante avant tout comptage. Le refus et le retrait sont aussi simples que l’acceptation et ne limitent pas l’accès au musée. Les événements sont supprimés après 13 mois au plus tard et les preuves après 25 mois."],
  ["Stockage navigateur et session", "Le navigateur peut conserver les préférences d’accessibilité, les souvenirs restaurés et la progression locale du jeu. Le choix de mesure est conservé pendant 180 jours et réinitialisé si une nouvelle version de politique exige un nouveau choix. Les marqueurs de session mémorisent l’introduction et évitent de compter plusieurs fois la même fiche dans une session. Vous pouvez effacer ces données depuis les paramètres du navigateur."],
  ["Assistant et prestataires", "Si vous utilisez l’assistant du conservateur, le texte de votre question et les informations de l’exposition concernée sont envoyés à l’API Google Gemini. N’y saisissez pas de données personnelles, confidentielles ou sensibles. Vercel fournit l’hébergement et Supabase l’authentification et la base de données. Ces prestataires peuvent traiter des données techniques et des journaux de sécurité selon leurs propres paramètres et contrats ; les durées, sous-traitants et lieux réels doivent être vérifiés par l’équipe."],
  ["Partage social", "Les boutons Facebook et LinkedIn sont des liens de partage ouverts uniquement après votre clic. Aucun SDK, pixel ou widget social n’est chargé automatiquement à l’ouverture d’une page. Le réseau choisi reçoit les informations techniques nécessaires à l’ouverture de son service. Le lien transmis est l’URL publique de l’exposition, sans identifiant de compte ni donnée de formulaire."],
  ["Finalités et bases juridiques", "Les comptes fournissent les fonctions demandées ; si le RGPD s’applique, l’exécution du service demandé peut être une base à examiner. La publication du livre d’or et la mesure d’audience reposent sur des choix explicites distincts. Les journaux techniques peuvent être nécessaires à la sécurité et au fonctionnement. Le responsable doit confirmer et documenter la base de chaque finalité au regard du droit tunisien et, si son champ territorial s’applique, du RGPD. La langue française ou un hébergement à Paris ne suffisent pas à eux seuls à démontrer l’application du RGPD."],
  ["Destinataires et transferts", "Les données nécessaires sont accessibles aux membres habilités de l’équipe, à Vercel et à Supabase. Les visiteurs voient les contenus du livre d’or et le classement publiés. Google reçoit les questions envoyées à l’assistant. Facebook ou LinkedIn ne reçoivent des informations qu’après le clic de partage. Le dépôt configure Vercel en région cdg1 (Paris), mais la région Supabase, les accès de support, les sous-traitants ultérieurs et les transferts internationaux doivent être vérifiés dans les consoles et contrats. L’équipe doit examiner les formalités tunisiennes applicables auprès de l’INPDP."],
  ["Durées de conservation", "Comptes et données associées : jusqu’à la suppression du compte. Livre d’or non lié à un compte : 12 mois maximum. Scores publics : 12 mois maximum. Événements de fréquentation : 13 mois maximum. Preuves de choix de mesure : 25 mois maximum. Choix de mesure local : 180 jours. Préférences et progression locales : jusqu’à leur suppression par vous ou par le navigateur. Journaux techniques des prestataires : selon leurs paramètres et contrats, à relever et documenter par l’équipe."],
  ["Vos droits", "Dans les conditions prévues par le droit applicable, vous pouvez demander l’accès, la rectification, l’effacement, la limitation, vous opposer à certains traitements et retirer votre consentement lorsque le traitement repose sur celui-ci. Vous pouvez supprimer votre compte depuis votre profil. Pour exercer vos droits, retirer une signature ou signaler un contenu illicite, contactez : " + (legalConfig.contactEmail ?? "adresse officielle à renseigner via NEXT_PUBLIC_MUSEE_CONTACT_EMAIL") + ". Les événements de mesure ne contiennent pas d’identifiant permettant de retrouver les visites d’une personne."],
  ["Mineurs et sécurité", "Le site ne demande pas de date de naissance et ne comporte pas de parcours spécifique de consentement parental. N’envoyez pas de données sensibles, d’informations privées sur des tiers ou de données concernant un enfant. Le responsable doit vérifier les obligations de la loi tunisienne n° 2004-63, notamment les formalités préalables, les règles relatives aux mineurs et les transferts à l’étranger. Les accès d’administration utilisent des comptes et peuvent exiger une double authentification TOTP."]
 ],
 ar: [
  ["المسؤول عن المعالجة ووسيلة الاتصال", "يجب على الفريق تحديد المسؤول قانونيًا قبل النشر النهائي. الاسم: " + (legalConfig.publisherName ?? "يجب ضبط MUSEE_PUBLISHER_NAME") + "؛ الصفة: " + (legalConfig.publisherStatus ?? "يجب ضبط MUSEE_PUBLISHER_STATUS") + "؛ العنوان: " + (legalConfig.publisherAddress ?? "يجب ضبط MUSEE_PUBLISHER_ADDRESS") + ". وسيلة الاتصال لممارسة الحقوق والإبلاغ: " + (legalConfig.contactEmail ?? "يجب ضبط NEXT_PUBLIC_MUSEE_CONTACT_EMAIL") + "."],
  ["الحسابات والمصادقة", "تتطلب بعض الوظائف حسابًا. تعالج Supabase Auth البريد الإلكتروني وكلمة المرور ضمن خدمة المصادقة وبيانات الجلسة. لا يخزن الموقع كلمة المرور كنص واضح في جداول التطبيق. يحتوي الملف الشخصي على اسم العرض والصورة الرمزية والدور وتاريخ الإنشاء، ويستطيع صاحب الحساب الاطلاع على بريده الإلكتروني. ويمكن تفعيل TOTP وتديره Supabase Auth."],
  ["التقدم والمتجر الافتراضي", "يحفظ التقدم المتزامن معرّفات الذكريات المستعادة ومراحل لعبة الهروب المكتملة وعدد الرموز الافتراضية وتاريخ التحديث. مشتريات المتجر هي مبادلة رموز بلا قيمة مالية؛ وتحفظ قاعدة البيانات معرّف العنصر والتكلفة والتاريخ والحساب. يؤدي حذف الحساب إلى حذف الملف الشخصي والتقدم والمشتريات والتوقيعات المرتبطة به."],
  ["سجل الزوار", "لنشر توقيع، يجب تسجيل الدخول وتحديد مربع موافقة غير محدد مسبقًا. يعالج الموقع الاسم المستعار والرسالة ومعرّف الحساب والتاريخ وخيار النشر وتوقيته وإصدار السياسة. يظهر الاسم المستعار والنص والتاريخ للعموم. يرفض الخادم النشر إذا تعذر حفظ إثبات الموافقة. تحذف التوقيعات المرتبطة بالحساب عند حذفه؛ وتحذف التوقيعات الأخرى خلال 12 شهرًا كحد أقصى."],
  ["ترتيب لعبة الهروب", "إذا أرسلت نتيجة، يحفظ الموقع الاسم المستعار والمستوى والنتيجة والمدة وعدد التلميحات والأخطاء ومعرّفًا تقنيًا للجولة والتاريخ. تظهر النتائج والاسم المستعار للعموم، ولا يظهر معرّف الجولة. تحذف النتائج خلال 12 شهرًا كحد أقصى."],
  ["قياس الزيارات الاختياري", "يظل القياس معطّلًا حتى تختار «موافقة». بعد الموافقة، تسجل زيارة صفحة معرض معرّف المعرض والتوقيت فقط. لا يضيف كود التطبيق إلى هذا الجدول معرّف حساب أو عنوان IP أو معرّف إعلان أو زائر. يحتوي ملف تعريف الارتباط HttpOnly على الاختيار وإصدار السياسة ومعرّف إثبات عشوائي والتوقيت؛ ويتحقق الخادم من الإثبات المطابق قبل القياس. الرفض والسحب بسيطان مثل الموافقة ولا يمنعان دخول المتحف. تحذف الأحداث بعد 13 شهرًا والإثباتات بعد 25 شهرًا كحد أقصى."],
  ["التخزين في المتصفح والجلسة", "قد يحفظ المتصفح تفضيلات إمكانية النفاذ والذكريات المستعادة والتقدم المحلي للعبة. يبقى اختيار القياس محفوظًا 180 يومًا ويعاد طلبه عند الحاجة إلى اختيار جديد بسبب تحديث السياسة. تحفظ مؤشرات الجلسة عرض المقدمة وتمنع تكرار احتساب الصفحة خلال الجلسة. يمكنك حذف هذه البيانات من إعدادات المتصفح."],
  ["المساعد ومزودو الخدمات", "إذا استخدمت مساعد أمين المتحف، يرسل نص سؤالك ومعلومات المعرض إلى Google Gemini API. لا تدخل بيانات شخصية أو سرية أو حساسة. توفر Vercel استضافة التطبيق وتوفر Supabase المصادقة وقاعدة البيانات. وقد تعالج هذه الجهات بيانات تقنية وسجلات أمن وفق إعداداتها وعقودها؛ ويجب على الفريق التحقق من المدد والمتعهدين الفرعيين ومواقع المعالجة الفعلية."],
  ["المشاركة الاجتماعية", "أزرار Facebook وLinkedIn روابط مشاركة لا تفتح إلا بعد النقر. لا يتم تحميل SDK أو بكسل أو أداة اجتماعية تلقائيًا عند فتح الصفحة. تتلقى الشبكة المختارة البيانات التقنية اللازمة عند فتح خدمتها. الرابط المرسل هو عنوان صفحة المعرض العامة دون معرّف حساب أو بيانات نموذج."],
  ["الأغراض والأسس القانونية", "توفر الحسابات الوظائف التي يطلبها المستخدم؛ وإذا انطبقت اللائحة الأوروبية فقد يكون تنفيذ الخدمة أساسًا يجب دراسته. يعتمد نشر سجل الزوار وقياس الزيارات على اختيارين صريحين منفصلين. وقد تكون السجلات التقنية ضرورية للأمن والتشغيل. يجب على المسؤول تأكيد الأسس القانونية لكل غرض وفق القانون التونسي وإذا انطبق النطاق الإقليمي للائحة الأوروبية. لا تكفي اللغة الفرنسية أو الاستضافة في باريس وحدهما لإثبات الانطباق."],
  ["المستلمون والنقل", "تتاح البيانات اللازمة لأعضاء الفريق المخولين وVercel وSupabase. ويمكن للزوار رؤية المحتوى المنشور في سجل الزوار وترتيب اللعبة. تتلقى Google الأسئلة المرسلة للمساعد. ولا تتلقى Facebook أو LinkedIn بيانات إلا بعد النقر على المشاركة. يضبط المستودع Vercel في cdg1 (باريس)، لكن يجب التحقق من منطقة Supabase ووصول الدعم والمتعهدين الفرعيين والنقل الدولي عبر العقود ولوحات التحكم. ويجب مراجعة الإجراءات التونسية لدى الهيئة الوطنية لحماية المعطيات الشخصية."],
  ["مدد الاحتفاظ", "الحسابات والبيانات المرتبطة: حتى حذف الحساب. توقيعات سجل الزوار غير المرتبطة بحساب: 12 شهرًا كحد أقصى. النتائج العامة: 12 شهرًا كحد أقصى. أحداث الزيارات: 13 شهرًا. إثباتات اختيار القياس: 25 شهرًا. اختيار القياس المحلي: 180 يومًا. التفضيلات والتقدم المحلي: حتى حذفها منك أو من المتصفح. سجلات مزودي الخدمات: وفق إعداداتهم وعقودهم، ويتعين على الفريق التحقق منها."],
  ["حقوقك", "وفق شروط القانون المنطبق، يمكنك طلب الاطلاع والتصحيح والمحو والتقييد والاعتراض على بعض المعالجات وسحب الموافقة. ويمكنك حذف حسابك من صفحة الملف الشخصي. لممارسة الحقوق أو إزالة توقيع أو الإبلاغ عن محتوى غير قانوني، راسل: " + (legalConfig.contactEmail ?? "يجب ضبط NEXT_PUBLIC_MUSEE_CONTACT_EMAIL") + ". ولا تتضمن أحداث القياس معرّفًا يتيح للموقع تحديد زيارات شخص بعينه."],
  ["القاصرون والأمن", "لا يطلب الموقع تاريخ الميلاد ولا يتضمن مسارًا خاصًا لموافقة الولي. لا ترسل بيانات حساسة أو معلومات خاصة بأشخاص آخرين أو بيانات طفل. يجب على المسؤول التحقق من التزامات القانون التونسي عدد 2004-63، ولا سيما الإجراءات المسبقة والقاصرون والنقل إلى الخارج. وقد تتطلب حسابات الإدارة مصادقة ثنائية TOTP."]
 ]
} as const;

export async function generateMetadata({ params }: PageProps<"/[lang]/confidentialite">): Promise<Metadata> {
 const { lang } = await params;
 if (!isLocale(lang)) return {};
 return { title: lang === "fr" ? "Politique de confidentialité" : "سياسة الخصوصية", description: lang === "fr" ? "Données, finalités, conservation, prestataires et droits." : "البيانات والأغراض ومدد الاحتفاظ ومزودو الخدمات والحقوق." };
}
/** Barre « Retour à l'accueil », seulement quand on arrive depuis l'introduction (?from=landing).
 * Isolée dans un Suspense : le reste de la page reste pré-rendu. */
async function LandingBack({ lang, searchParams }: { lang: "fr" | "ar"; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
 const ar = lang === "ar";
 if ((await searchParams).from !== "landing") return null;
 return <nav aria-label={ar ? "العودة" : "Retour"} className="sticky top-[4.5rem] z-30 -mx-4 mb-6 flex items-center border-b border-stone-200 bg-white/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
   <Link href={"/" + lang} className="inline-flex items-center gap-2 text-sm font-semibold text-navy-900 hover:text-museum-blue">
    <span aria-hidden="true">{ar ? "→" : "←"}</span>{ar ? "العودة إلى الصفحة الرئيسية" : "Retour à l’accueil"}
   </Link>
  </nav>;
}

export default async function PrivacyPage({ params, searchParams }: PageProps<"/[lang]/confidentialite">) {
 const { lang } = await params;
 if (!isLocale(lang)) notFound();
 const ar = lang === "ar";
 return <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:py-16" dir={ar ? "rtl" : "ltr"}>
  <Suspense fallback={null}><LandingBack lang={lang} searchParams={searchParams} /></Suspense>
  <header className="border-b border-stone-200 pb-8">
   <p className="eyebrow text-charcoal">{ar ? "الشفافية والاختيار" : "Transparence et choix"}</p>
   <h1 className="mt-3 font-display text-4xl font-semibold leading-tight text-navy-900 sm:text-5xl">{ar ? "سياسة الخصوصية" : "Politique de confidentialité"}</h1>
   <p className="mt-5 max-w-3xl text-base leading-relaxed text-charcoal/80">{ar ? "تصف هذه السياسة الوظائف التي تعالج البيانات في متحف 2046 بما في ذلك الحسابات وسجل الزوار وقياس الزيارات." : "Cette politique décrit les traitements identifiés dans le code : comptes, livre d’or, classement, assistant, partage et mesure d’audience."}</p>
   <p className="mt-4 text-xs text-grey-500">{ar ? "الإصدار" : "Version"} {PRIVACY_POLICY_VERSION} · 4 décembre 2026</p>
  </header>
  <aside className="mt-8 rounded-lg border border-amber-300 bg-amber-50 p-5 text-sm leading-relaxed text-amber-950">
   <h2 className="font-semibold">{ar ? "نقاط تتطلب تأكيد الفريق" : "Éléments à confirmer avant publication"}</h2>
   <p className="mt-2">{ar ? "لا يمكن إثبات هوية المسؤول وعنوانه وصفته ومدير النشر ووسيلة الاتصال ومنطقة Supabase والعقود ومدد سجلات المزودين والنقل الدولي وإجراءات الهيئة الوطنية من خلال الشيفرة وحدها. يجب التحقق منها واستكمالها قبل تسليم الملف." : "L’identité, le statut, l’adresse du responsable, le directeur de publication, le contact officiel, la région Supabase, les contrats, les journaux des prestataires, les transferts et les formalités INPDP ne peuvent pas être établis par le seul code source. Ils doivent être vérifiés et complétés par l’équipe."}</p>
  </aside>
  <div className="mt-10 space-y-8">
   {sections[lang].map(([heading, body]) => <section key={heading} className="space-y-3">
    <h2 className="font-display text-2xl font-semibold text-navy-900">{heading}</h2><p className="leading-relaxed text-charcoal/80">{body}</p>
   </section>)}
  </div>
  <section className="mt-12 border-t border-stone-200 pt-8">
   <h2 className="font-display text-2xl font-semibold text-navy-900">{ar ? "التخزين في المتصفح" : "Stockage identifié dans le navigateur"}</h2>
   <dl className="mt-4 divide-y divide-stone-200 rounded-lg border border-stone-200 bg-white">
    {(ar ? [
      ["musee2046-a11y","تفضيلات إمكانية النفاذ."],["musee2046-restored","معرّفات الذكريات المستعادة."],["escape2046","تقدم Cyber Escape المحلي."],["musee2046-analytics-consent","اختيار قياس الزيارات بإصدار محدد لمدة 180 يومًا."],["Cookie HttpOnly musee2046-analytics-consent","الاختيار والإصدار ومعرّف إثبات عشوائي والتوقيت؛ يتحقق منه الخادم."],["sessionStorage door-seen / vue-[id]","عرض المقدمة ومنع تكرار احتساب الصفحة خلال الجلسة."]
    ] : [
      ["musee2046-a11y","Préférences d’accessibilité."],["musee2046-restored","Identifiants des souvenirs restaurés."],["escape2046","Progression locale du Cyber Escape."],["musee2046-analytics-consent","Choix de mesure versionné, conservé 180 jours."],["Cookie HttpOnly musee2046-analytics-consent","Choix, version, identifiant aléatoire de preuve et horodatage ; vérifié côté serveur."],["sessionStorage door-seen / vue-[id]","Introduction affichée et anti-comptage d’une fiche durant la session."]
    ]).map(([key,value]) => <div key={key} className="grid gap-1 p-4 sm:grid-cols-[minmax(12rem,0.8fr)_1.2fr] sm:gap-6"><dt className="break-words text-sm font-semibold text-charcoal">{key}</dt><dd className="text-sm leading-relaxed text-charcoal/75">{value}</dd></div>)}
   </dl>
  </section>
  <AnalyticsPreferences lang={lang} />
  <nav className="mt-10 flex flex-wrap gap-5 border-t border-stone-200 pt-6 text-sm">
   <Link href={"/" + lang + "/mentions-legales"} className="font-semibold text-museum-blue underline underline-offset-4">{ar ? "البيانات القانونية" : "Mentions légales"}</Link>
   <Link href={"/" + lang} className="font-semibold text-museum-blue underline underline-offset-4">{ar ? "العودة إلى المتحف" : "Retour au musée"}</Link>
  </nav>
 </article>;
}
