import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/dict";

const copy = {
  fr: {
    title: "Mentions légales",
    intro: "Informations relatives à l’édition, à l’hébergement et à l’utilisation du site Musée 2046.",
    warningTitle: "Informations à valider avant publication définitive",
    warning: "Cette page est un état transparent des informations disponibles dans le dépôt. L’équipe doit renseigner l’identité légale de l’éditeur, le directeur ou la directrice de publication et un moyen de contact officiel. Ne remplacez pas ces éléments par des coordonnées personnelles sans accord.",
    sections: [
      { title: "Édition du site", rows: [
        ["Nom du site", "Musée 2046"],
        ["Éditeur identifié dans le projet", "Équipe projet Musée 2046 — projet étudiant réalisé dans le cadre de la Nuit de l’Info 2026, depuis la Tunisie."],
        ["Forme juridique / identité légale", "Projet étudiant ; aucune personne morale éditrice n’est identifiée dans le dépôt. À confirmer par l’équipe."],
        ["Directeur ou directrice de publication", "Nom et qualité à confirmer et à ajouter par l’équipe."],
        ["Contact officiel", "Adresse e-mail ou autre moyen de contact officiel à ajouter par l’équipe."],
      ]},
      { title: "Hébergement et services techniques", rows: [
        ["Hébergement de l’application", "Vercel Inc. — le projet indique une région de déploiement cdg1 (Paris). Configuration de production à confirmer."],
        ["Base de données", "Supabase — fournisseur de base de données utilisé si le service est configuré. Région, localisation réelle des données et configuration de production à confirmer dans le tableau de bord Supabase."],
        ["Nom de domaine", "Domaine de production utilisé par l’équipe ; titulaire et bureau d’enregistrement à confirmer."],
      ]},
      { title: "Propriété intellectuelle", paragraphs: [
        "Les contenus, textes, illustrations, éléments graphiques et composants du site sont ceux du projet Musée 2046 ou sont utilisés selon les droits et licences applicables. Pour signaler un contenu ou une utilisation qui poserait problème, contactez l’équipe via le contact officiel qui doit être publié sur cette page."
      ]},
      { title: "Données personnelles", paragraphs: [
        "Les traitements de données et les choix proposés aux visiteurs sont décrits dans la politique de confidentialité. Cette page ne remplace pas cette information."
      ]},
      { title: "Signalement", paragraphs: [
        "Pour signaler un contenu illicite ou une difficulté liée au site, utilisez le contact officiel du projet dès qu’il aura été ajouté par l’équipe."
      ]}
    ],
    privacy: "Consulter la politique de confidentialité",
    home: "Retour au musée",
    footer: "Dernière mise à jour : 4 décembre 2026 · Version de travail 1.0"
  },
  ar: {
    title: "البيانات القانونية",
    intro: "معلومات حول نشر موقع متحف 2046 واستضافته واستخدامه.",
    warningTitle: "معلومات يجب على الفريق تأكيدها قبل النشر النهائي",
    warning: "تعرض هذه الصفحة المعلومات المتاحة حاليًا في مستودع المشروع بكل شفافية. يجب على الفريق إضافة الهوية القانونية للجهة الناشرة واسم مدير النشر ووسيلة اتصال رسمية. لا تُدرج بيانات شخصية دون موافقة أصحابها.",
    sections: [
      { title: "نشر الموقع", rows: [
        ["اسم الموقع", "متحف 2046"],
        ["الجهة الناشرة وفق المشروع", "فريق مشروع متحف 2046 — مشروع طلابي أُنجز في إطار ليلة الإعلامية 2026 من تونس."],
        ["الشكل القانوني / الهوية القانونية", "مشروع طلابي؛ لا يحدد المستودع شخصًا معنويًا ناشرًا. يجب على الفريق التأكيد."],
        ["مدير أو مديرة النشر", "يجب على الفريق تأكيد الاسم والصفة وإضافتهما."],
        ["وسيلة الاتصال الرسمية", "يجب على الفريق إضافة بريد إلكتروني أو وسيلة اتصال رسمية أخرى."],
      ]},
      { title: "الاستضافة والخدمات التقنية", rows: [
        ["استضافة التطبيق", "Vercel Inc. — يشير المشروع إلى منطقة نشر cdg1 (باريس). يجب التحقق من إعدادات الإنتاج."],
        ["قاعدة البيانات", "Supabase — مزود قاعدة البيانات عند إعداد الخدمة. يجب تأكيد المنطقة وموقع البيانات وإعدادات الإنتاج من لوحة تحكم Supabase."],
        ["اسم النطاق", "نطاق الإنتاج الذي يستخدمه الفريق؛ يجب تأكيد صاحبه ومسجل النطاق."],
      ]},
      { title: "الملكية الفكرية", paragraphs: [
        "المحتويات والنصوص والرسوم والعناصر البصرية ومكونات الموقع تابعة لمشروع متحف 2046 أو مستخدمة وفق الحقوق والتراخيص المعمول بها. للإبلاغ عن محتوى أو استخدام قد يسبب إشكالًا، يرجى التواصل مع الفريق عبر وسيلة الاتصال الرسمية التي يجب إضافتها إلى هذه الصفحة."
      ]},
      { title: "البيانات الشخصية", paragraphs: [
        "تُشرح معالجة البيانات والخيارات المتاحة للزوار في سياسة الخصوصية. ولا تحل هذه الصفحة محل تلك المعلومات."
      ]},
      { title: "الإبلاغ", paragraphs: [
        "للإبلاغ عن محتوى غير قانوني أو مشكلة متعلقة بالموقع، يرجى استخدام وسيلة الاتصال الرسمية للمشروع بعد أن يضيفها الفريق."
      ]}
    ],
    privacy: "اطّلع على سياسة الخصوصية",
    home: "العودة إلى المتحف",
    footer: "آخر تحديث: 4 ديسمبر 2026 · نسخة عمل 1.0"
  }
} as const;

export default async function LegalPage({ params }: PageProps<"/[lang]/mentions-legales">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = copy[lang];

  return (
    <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:py-16" dir={lang === "ar" ? "rtl" : "ltr"}>
      <header className="mb-10 border-b border-stone-200 pb-8">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-grey-500">Musée 2046</p>
        <h1 className="font-display text-4xl font-semibold text-navy-900 sm:text-5xl">{t.title}</h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-charcoal/75">{t.intro}</p>
      </header>

      <aside className="mb-10 rounded-lg border border-amber-300 bg-amber-50 p-5 text-sm leading-relaxed text-amber-950">
        <h2 className="font-semibold">{t.warningTitle}</h2>
        <p className="mt-2">{t.warning}</p>
      </aside>

      <div className="space-y-10">
        {t.sections.map((section) => (
          <section key={section.title} className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-navy-900">{section.title}</h2>
            {"rows" in section && (
              <dl className="divide-y divide-stone-200 rounded-lg border border-stone-200 bg-white">
                {section.rows.map(([label, value]) => (
                  <div key={label} className="grid gap-1 p-4 sm:grid-cols-[minmax(12rem,0.8fr)_1.2fr] sm:gap-6">
                    <dt className="text-sm font-semibold text-charcoal">{label}</dt>
                    <dd className="text-sm leading-relaxed text-charcoal/75">{value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {"paragraphs" in section && section.paragraphs.map((paragraph) => (
              <p key={paragraph} className="leading-relaxed text-charcoal/75">{paragraph}</p>
            ))}
          </section>
        ))}
      </div>

      <nav className="mt-12 flex flex-wrap gap-5 border-t border-stone-200 pt-6 text-sm">
        <Link href={`/${lang}/confidentialite`} className="font-semibold text-museum-blue underline underline-offset-4">{t.privacy}</Link>
        <Link href={`/${lang}`} className="font-semibold text-museum-blue underline underline-offset-4">{t.home}</Link>
      </nav>
      <p className="mt-8 text-xs text-grey-500">{t.footer}</p>
    </main>
  );
}
