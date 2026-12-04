import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/dict";
import { legalConfig } from "@/lib/legal-config";

export default async function LegalPage({ params }: PageProps<"/[lang]/mentions-legales">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const ar = lang === "ar";
  const email = legalConfig.contactEmail;
  const missing = !legalConfig.publisherName || !legalConfig.publisherStatus || !legalConfig.publisherAddress ||
    !legalConfig.publicationDirector || !email || !legalConfig.hostingAddress || !legalConfig.hostingPhone;
  const rows: [string, string][] = ar ? [
    ["اسم الموقع", "متحف 2046"],
    ["الجهة الناشرة", legalConfig.publisherName ?? "غير محدد - يجب ضبط MUSEE_PUBLISHER_NAME"],
    ["الصفة أو الشكل القانوني", legalConfig.publisherStatus ?? "يجب ضبط MUSEE_PUBLISHER_STATUS"],
    ["عنوان الجهة الناشرة", legalConfig.publisherAddress ?? "يجب ضبط MUSEE_PUBLISHER_ADDRESS"],
    ["مدير النشر", legalConfig.publicationDirector ?? "يجب ضبط MUSEE_PUBLICATION_DIRECTOR"],
    ["وسيلة الاتصال والإبلاغ", email ?? "يجب ضبط NEXT_PUBLIC_MUSEE_CONTACT_EMAIL"],
    ["استضافة التطبيق", legalConfig.hostingProvider],
    ["عنوان جهة الاستضافة", legalConfig.hostingAddress ?? "يجب التحقق من العنوان القانوني في وثائق المزود."],
    ["هاتف جهة الاستضافة", legalConfig.hostingPhone ?? "يجب التحقق من رقم الهاتف الرسمي للمزود."],
    ["منطقة الاستضافة", "cdg1 (باريس) وفق إعدادات المستودع؛ يجب التحقق من مشروع الإنتاج."],
    ["مزود قاعدة البيانات", "Supabase؛ يجب التحقق من المنطقة وموقع البيانات من لوحة التحكم."],
    ["مسجل النطاق وصاحبه", [legalConfig.domainRegistrar, legalConfig.domainRegistrant].filter(Boolean).join(" / ") || "يجب تأكيدهما من حساب تسجيل النطاق."],
  ] : [
    ["Nom du site", "Musée 2046"],
    ["Éditeur", legalConfig.publisherName ?? "Non renseigné - définir MUSEE_PUBLISHER_NAME"],
    ["Statut ou forme juridique", legalConfig.publisherStatus ?? "Non renseigné - définir MUSEE_PUBLISHER_STATUS"],
    ["Adresse de l’éditeur", legalConfig.publisherAddress ?? "Non renseignée - définir MUSEE_PUBLISHER_ADDRESS"],
    ["Directeur ou directrice de publication", legalConfig.publicationDirector ?? "Non renseigné - définir MUSEE_PUBLICATION_DIRECTOR"],
    ["Contact officiel et signalement", email ?? "Non renseigné - définir NEXT_PUBLIC_MUSEE_CONTACT_EMAIL"],
    ["Hébergeur de l’application", legalConfig.hostingProvider],
    ["Adresse de l’hébergeur", legalConfig.hostingAddress ?? "À vérifier dans les coordonnées contractuelles du prestataire."],
    ["Téléphone de l’hébergeur", legalConfig.hostingPhone ?? "À vérifier dans les coordonnées officielles du prestataire."],
    ["Région de déploiement", "cdg1 (Paris) selon la configuration du dépôt ; vérifier le projet de production."],
    ["Base de données", "Supabase ; vérifier la région et l’emplacement des données dans la console."],
    ["Titulaire et bureau d’enregistrement du domaine", [legalConfig.domainRegistrant, legalConfig.domainRegistrar].filter(Boolean).join(" / ") || "À confirmer depuis le compte d’enregistrement du domaine."],
  ];
  const text = ar ? {
    title: "البيانات القانونية", intro: "معلومات حول نشر موقع متحف 2046 واستضافته ووسائل الاتصال والإبلاغ.",
    warningTitle: "يجب استكمال البيانات قبل النشر النهائي",
    warning: "لا يحدد مستودع المشروع الجهة المسؤولة قانونيًا عن النشر. الحقول غير المحددة ليست بيانات صالحة للنشر النهائي. يجب على الفريق تأكيدها دون اختلاق هوية أو عنوان.",
    property: "الملكية الفكرية والإبلاغ", propertyText: "المحتويات تابعة للمشروع أو مستخدمة وفق الحقوق والتراخيص. يمكن الإبلاغ عن محتوى غير قانوني أو مشكلة عبر وسيلة الاتصال الرسمية المذكورة أعلاه.",
    privacy: "سياسة الخصوصية", home: "العودة إلى المتحف",
    incomplete: "ما زالت بيانات قانونية أساسية غير مهيأة.", complete: "تم ملء الحقول المتاحة؛ يجب التحقق من صحتها قانونيًا.",
  } : {
    title: "Mentions légales", intro: "Informations relatives à l’édition, à l’hébergement, aux contacts et au signalement de contenus.",
    warningTitle: "Informations à compléter avant publication définitive",
    warning: "Le dépôt ne permet pas d’identifier la personne ou l’entité juridiquement responsable de l’édition. Les champs non renseignés ne constituent pas des mentions légales complètes. L’équipe doit les confirmer sans inventer d’identité ou d’adresse.",
    property: "Propriété intellectuelle et signalement", propertyText: "Les contenus, textes, illustrations et éléments graphiques appartiennent au projet ou sont utilisés selon les droits et licences applicables. Pour signaler un contenu illicite ou une difficulté liée au site, contactez le responsable via l’adresse officielle ci-dessus.",
    privacy: "Politique de confidentialité", home: "Retour au musée",
    incomplete: "Des informations légales essentielles ne sont pas encore configurées.", complete: "Les champs disponibles sont renseignés ; leur exactitude juridique doit encore être vérifiée.",
  };
  return (
    <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:py-16" dir={ar ? "rtl" : "ltr"}>
      <header className="mb-8 border-b border-stone-200 pb-8">
        <p className="eyebrow text-charcoal">Musée 2046</p>
        <h1 className="mt-3 font-display text-4xl font-semibold text-navy-900 sm:text-5xl">{text.title}</h1>
        <p className="mt-4 leading-relaxed text-charcoal/75">{text.intro}</p>
      </header>
      <aside className="mb-8 rounded-lg border border-amber-300 bg-amber-50 p-5 text-sm leading-relaxed text-amber-950">
        <h2 className="font-semibold">{text.warningTitle}</h2>
        <p className="mt-2">{missing ? text.incomplete : text.complete}</p>
        <p className="mt-2">{text.warning}</p>
      </aside>
      <section aria-labelledby="publisher-info">
        <h2 id="publisher-info" className="font-display text-2xl font-semibold text-navy-900">{ar ? "معلومات النشر والاستضافة" : "Édition et hébergement"}</h2>
        <dl className="mt-4 divide-y divide-stone-200 rounded-lg border border-stone-200 bg-white">
          {rows.map(([label, value]) => <div key={label} className="grid gap-1 p-4 sm:grid-cols-[minmax(12rem,0.8fr)_1.2fr] sm:gap-6">
            <dt className="text-sm font-semibold text-charcoal">{label}</dt>
            <dd className="break-words text-sm leading-relaxed text-charcoal/75">
              {(label.toLowerCase().includes("contact") || label.includes("اتصال")) && email
                ? <a href={"mailto:" + email} className="text-museum-blue underline">{email}</a> : value}
            </dd>
          </div>)}
        </dl>
      </section>
      <section className="mt-10">
        <h2 className="font-display text-2xl font-semibold text-navy-900">{text.property}</h2>
        <p className="mt-3 leading-relaxed text-charcoal/75">{text.propertyText}</p>
      </section>
      <nav className="mt-12 flex flex-wrap gap-5 border-t border-stone-200 pt-6 text-sm">
        <Link href={"/" + lang + "/confidentialite"} className="font-semibold text-museum-blue underline underline-offset-4">{text.privacy}</Link>
        <Link href={"/" + lang} className="font-semibold text-museum-blue underline underline-offset-4">{text.home}</Link>
      </nav>
    </main>
  );
}
