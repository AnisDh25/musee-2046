import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/dict";

const copy = {
  fr: {
    title: "Politique de confidentialité",
    intro:
      "Cette page explique quelles informations sont utilisées par Musée 2046, à quelles fins et quels choix sont disponibles. Elle décrit les fonctionnalités identifiées dans le code du projet.",
    updated: "Version 1.0 · Mise à jour : 4 décembre 2026",
    transparencyTitle: "Informations à confirmer par l’équipe",
    transparency:
      "Le dépôt ne désigne pas encore une personne ou une entité responsable du traitement, un contact dédié à la protection des données ni une durée de conservation précise. Ces informations doivent être validées et ajoutées par l’équipe avant de présenter cette page comme une politique définitive.",
    sections: [
      {
        title: "1. Présentation et responsable du traitement",
        paragraphs: [
          "Musée 2046 est un projet étudiant réalisé depuis la Tunisie dans le cadre de la Nuit de l’Info 2026. Le site est un musée numérique bilingue proposant des expositions, des visites guidées, un livre d’or et un jeu Cyber Escape.",
          "L’identité et les coordonnées du responsable du traitement doivent être confirmées par l’équipe du projet. Aucun nom ni contact personnel n’est inventé ou publié dans cette version.",
        ],
        bullets: [],
      },
      {
        title: "2. Informations traitées",
        paragraphs: [
          "Livre d’or : si vous envoyez un message, le site enregistre le pseudo que vous avez choisi, le texte du message et la date de création. Le pseudo et le message sont affichés publiquement dans le livre d’or. Le formulaire ne demande pas d’adresse e-mail.",
          "Mesure des consultations : lorsqu’une fiche d’exposition est consultée, l’application peut enregistrer l’identifiant de cette exposition et la date/heure de l’événement dans la base de données afin de calculer les expositions les plus consultées. Une clé temporaire dans la session du navigateur limite le comptage à une fois par exposition et par session. Le schéma de cette table ne comporte pas de champ d’identification du visiteur. Le schéma SQL actuel autorise toutefois la lecture publique des lignes brutes de la table vues : elles contiennent un identifiant d’exposition et un horodatage, sans nom, pseudo ni identifiant de visiteur. L’équipe devrait réévaluer cette permission si seuls les résultats agrégés doivent être accessibles publiquement.",
          "Stockage local dans le navigateur : les préférences d’accessibilité, les souvenirs restaurés et la progression du Cyber Escape sont enregistrés dans le navigateur pour que ces fonctionnalités conservent leur état. La session mémorise également si l’introduction de la porte a déjà été affichée.",
          "Données techniques : les fournisseurs d’hébergement et de base de données peuvent traiter des données techniques nécessaires à la fourniture, à la sécurité et au diagnostic de leurs services, conformément à leurs propres politiques et journaux techniques.",
        ],
        bullets: [],
      },
      {
        title: "3. Finalités",
        paragraphs: ["Les informations sont utilisées pour faire fonctionner les fonctionnalités suivantes :"],
        bullets: [
          "afficher le musée, ses expositions et ses fonctionnalités en français et en arabe ;",
          "mémoriser localement les préférences d’accessibilité, les souvenirs restaurés et l’avancement du jeu ;",
          "publier les contributions que les visiteurs saisissent dans le livre d’or ;",
          "calculer un classement agrégé des expositions les plus consultées ;",
          "héberger, sécuriser et maintenir le service.",
        ],
      },
      {
        title: "4. Publication du livre d’or et mesure d’audience",
        paragraphs: [
          "La publication du pseudo et du message rend ces informations accessibles aux autres visiteurs. Avant l’envoi, le formulaire demande une autorisation distincte pour afficher publiquement votre pseudo et votre message. Cette case n’est pas cochée par défaut et le serveur refuse l’envoi si elle n’est pas activée. La base enregistre le statut de l’autorisation, sa date et la version de la présente politique.",
          "N’inscrivez pas dans le livre d’or de données sensibles, de coordonnées privées ou d’informations concernant une autre personne. Une demande de retrait doit pouvoir être adressée à l’équipe du projet par un canal de contact officiel, qui reste à publier.",
          "Le compteur de vues est une mesure d’audience interne. Son éventuelle exemption de consentement au titre des règles applicables aux traceurs doit être vérifiée au regard de ses modalités réelles et des conditions fixées par l’autorité compétente. Cette page ne prétend pas établir cette exemption.",
        ],
        bullets: [],
      },
      {
        title: "5. Stockage dans le navigateur et traceurs",
        paragraphs: [
          "Le code du site utilise localStorage pour conserver les préférences d’accessibilité, les souvenirs restaurés et la sauvegarde du Cyber Escape. Il utilise sessionStorage pour mémoriser l’introduction déjà affichée et limiter le comptage des vues pendant une session. Ces éléments servent aux fonctionnalités du musée et ne sont pas présentés comme des cookies publicitaires.",
          "Le code applicatif examiné ne contient pas d’intégration déclarée à un outil publicitaire ou à un SDK de partage social. Les mécanismes techniques ajoutés par le navigateur, l’hébergeur ou les fournisseurs tiers doivent néanmoins être vérifiés dans l’environnement de production.",
          "Vous pouvez supprimer les données locales depuis les paramètres de votre navigateur. Cela peut réinitialiser vos préférences, souvenirs restaurés ou votre progression dans le jeu.",
        ],
        bullets: [],
      },
      {
        title: "6. Destinataires et prestataires",
        paragraphs: [
          "Les données du livre d’or et les événements de consultation sont enregistrés dans Supabase lorsque la base est configurée. Le dépôt du projet indique une région Supabase eu-west-3 (Paris) et un déploiement Vercel en région cdg1 (Paris). L’équipe doit vérifier que ces paramètres correspondent toujours à la configuration de production.",
          "Les membres autorisés de l’équipe peuvent accéder aux données pour administrer le musée. Les messages du livre d’or sont publics par conception. Les fournisseurs techniques peuvent traiter des données dans le cadre de l’hébergement, du stockage et de la sécurité de leurs services.",
        ],
        bullets: [],
      },
      {
        title: "7. Durée de conservation",
        paragraphs: [
          "Les données enregistrées dans localStorage restent dans votre navigateur jusqu’à leur suppression par vos soins ou par le navigateur. Les données de session sont supprimées à la fin de la session selon le fonctionnement du navigateur.",
          "Les données du livre d’or et de mesure d’audience restent dans la base de données jusqu’à leur suppression. Le dépôt ne définit pas encore de durée de conservation métier. L’équipe doit fixer et appliquer une durée adaptée à chaque finalité, puis supprimer ou anonymiser les données à son terme.",
        ],
        bullets: [],
      },
      {
        title: "8. Vos droits et contact",
        paragraphs: [
          "Selon les règles applicables à votre situation, vous pouvez notamment demander l’accès aux données vous concernant, leur rectification ou leur effacement, vous opposer à certains traitements ou retirer un consentement lorsque le traitement repose sur celui-ci.",
          "Pour exercer vos droits ou demander le retrait d’un message du livre d’or, contactez l’équipe via le canal officiel du projet. Une adresse de contact dédiée doit être ajoutée ici par l’équipe avant la mise en production définitive. Vous pouvez également saisir l’autorité de contrôle compétente, notamment l’INPDP en Tunisie, selon les conditions prévues par la loi.",
        ],
        bullets: [],
      },
      {
        title: "9. Sécurité et mises à jour",
        paragraphs: [
          "L’équipe limite l’accès administratif aux personnes autorisées et s’appuie sur les contrôles d’accès des services utilisés. Aucun service en ligne ne peut toutefois garantir une sécurité absolue.",
          "Cette politique peut être mise à jour si les fonctionnalités ou les traitements changent. La date de mise à jour sera indiquée en haut de la page.",
        ],
        bullets: [],
      },
    ],
    home: "Retour au musée",
  },
  ar: {
    title: "سياسة الخصوصية",
    intro:
      "توضح هذه الصفحة المعلومات التي يستخدمها متحف 2046، وأغراض استخدامها، والخيارات المتاحة للزوار. وهي تصف الوظائف التي تم تحديدها في الشيفرة الحالية للمشروع.",
    updated: "الإصدار 1.0 · آخر تحديث: 4 ديسمبر 2026",
    transparencyTitle: "معلومات يتعيّن على الفريق تأكيدها",
    transparency:
      "لا يحدد مستودع المشروع بعد الشخص أو الجهة المسؤولة عن معالجة البيانات، ولا جهة اتصال مخصصة لحماية البيانات، ولا مدة دقيقة للاحتفاظ بها. يجب على الفريق تأكيد هذه المعلومات وإضافتها قبل اعتبار هذه الصفحة سياسة نهائية.",
    sections: [
      {
        title: "1. تقديم الموقع والمسؤول عن المعالجة",
        paragraphs: [
          "متحف 2046 مشروع طلابي أُنجز من تونس في إطار ليلة الإعلامية 2026. وهو متحف رقمي ثنائي اللغة يضم معارض وجولات موجهة وسجلًا للزوار ولعبة الهروب السيبراني.",
          "يجب على فريق المشروع تأكيد هوية وبيانات الاتصال بالجهة المسؤولة عن معالجة البيانات. لم تتم إضافة أي اسم أو بيانات اتصال شخصية دون تأكيد.",
        ],
        bullets: [],
      },
      {
        title: "2. المعلومات التي تتم معالجتها",
        paragraphs: [
          "سجل الزوار: عند إرسال رسالة، يسجل الموقع الاسم المستعار الذي اخترته ونص الرسالة وتاريخ إنشائها. ويُعرض الاسم المستعار والرسالة للعموم في سجل الزوار. لا يطلب النموذج عنوان بريد إلكتروني.",
          "قياس زيارات المعارض: عند زيارة صفحة معرض، قد يسجل التطبيق معرّف المعرض وتاريخ ووقت الحدث في قاعدة البيانات لحساب المعارض الأكثر زيارة. ويحدّ مفتاح مؤقت في جلسة المتصفح من احتساب المعرض نفسه أكثر من مرة في الجلسة الواحدة. ولا يحتوي مخطط جدول الزيارات على حقل يعرّف الزائر. لكن مخطط SQL الحالي يسمح بالقراءة العامة للسجلات الخام في جدول vues؛ وهي تتضمن معرّف المعرض والطابع الزمني دون اسم أو لقب أو معرّف للزائر. وينبغي للفريق مراجعة هذا الإذن إذا كان المطلوب إتاحة النتائج المجمّعة فقط للعموم.",
          "التخزين المحلي في المتصفح: تُحفظ إعدادات إمكانية النفاذ والذكريات المستعادة وتقدم لعبة الهروب السيبراني في المتصفح حتى تحتفظ هذه الوظائف بحالتها. كما تحفظ الجلسة معلومة تفيد بأن مقدمة الباب قد عُرضت من قبل.",
          "البيانات التقنية: قد يعالج مزودو الاستضافة وقاعدة البيانات معلومات تقنية لازمة لتقديم خدماتهم وحمايتها وتشخيص الأعطال، وفق سياساتهم وسجلاتهم التقنية الخاصة.",
        ],
        bullets: [],
      },
      {
        title: "3. أغراض الاستخدام",
        paragraphs: ["تُستخدم المعلومات لتشغيل الوظائف التالية:"],
        bullets: [
          "عرض المتحف ومعارضه ووظائفه باللغتين الفرنسية والعربية؛",
          "حفظ إعدادات إمكانية النفاذ والذكريات المستعادة وتقدم اللعبة محليًا؛",
          "نشر المساهمات التي يرسلها الزوار في سجل الزوار؛",
          "حساب ترتيب المعارض الأكثر زيارة بصورة إجمالية؛",
          "استضافة الخدمة وحمايتها وصيانتها.",
        ],
      },
      {
        title: "4. نشر رسائل سجل الزوار وقياس الجمهور",
        paragraphs: [
          "يؤدي نشر الاسم المستعار والرسالة إلى إتاحتهما للزوار الآخرين. قبل الإرسال، يطلب النموذج موافقة مستقلة على عرض لقبك ورسالتك للعموم. لا تكون هذه الخانة محددة مسبقًا، ويرفض الخادم الإرسال إذا لم يتم تفعيلها. وتسجل قاعدة البيانات حالة الموافقة وتاريخها وإصدار سياسة الخصوصية المعمول بها.",
          "يرجى عدم إدراج بيانات حساسة أو معلومات اتصال خاصة أو معلومات تخص شخصًا آخر في سجل الزوار. يجب أن يتمكن صاحب الرسالة من طلب حذفها عبر قناة الاتصال الرسمية للمشروع، التي يتعين على الفريق نشرها.",
          "يُستخدم عداد الزيارات لقياس جمهور المتحف داخليًا. ويجب التحقق مما إذا كان هذا القياس يستوفي شروط الإعفاء من الموافقة المسبقة وفق القواعد المطبقة. لا تدّعي هذه الصفحة أن الإعفاء متحقق تلقائيًا.",
        ],
        bullets: [],
      },
      {
        title: "5. التخزين في المتصفح وأدوات التتبع",
        paragraphs: [
          "تستخدم شيفرة الموقع localStorage لحفظ إعدادات إمكانية النفاذ والذكريات المستعادة وبيانات لعبة الهروب السيبراني. كما تستخدم sessionStorage لتذكر عرض مقدمة الباب والحد من احتساب الزيارات خلال الجلسة. تخدم هذه العناصر وظائف المتحف ولا تُعرض على أنها ملفات تعريف ارتباط إعلانية.",
          "لم يُعثر في الشيفرة التطبيقية التي تمت مراجعتها على تكامل معلن مع أداة إعلانية أو مكتبة مشاركة اجتماعية. ومع ذلك، ينبغي التحقق من الآليات التقنية التي قد يضيفها المتصفح أو مزود الاستضافة أو مزودو الخدمات في بيئة الإنتاج.",
          "يمكنك حذف البيانات المحلية من إعدادات المتصفح. وقد يؤدي ذلك إلى إعادة ضبط تفضيلاتك والذكريات المستعادة وتقدمك في اللعبة.",
        ],
        bullets: [],
      },
      {
        title: "6. الجهات المستلمة ومزودو الخدمات",
        paragraphs: [
          "تُحفظ بيانات سجل الزوار وأحداث الزيارات في Supabase عند إعداد قاعدة البيانات. ويشير مستودع المشروع إلى منطقة Supabase eu-west-3 (باريس) وإلى نشر Vercel في منطقة cdg1 (باريس). يجب على الفريق التحقق من أن هذه الإعدادات ما زالت مطابقة لبيئة الإنتاج.",
          "يمكن لأعضاء الفريق المصرح لهم الوصول إلى البيانات لإدارة المتحف. رسائل سجل الزوار متاحة للعموم بطبيعتها. وقد يعالج مزودو الخدمات التقنية البيانات في إطار الاستضافة والتخزين وأمن خدماتهم.",
        ],
        bullets: [],
      },
      {
        title: "7. مدة الاحتفاظ",
        paragraphs: [
          "تبقى البيانات المخزنة في localStorage داخل المتصفح إلى أن تحذفها أنت أو المتصفح. وتحذف بيانات الجلسة عند انتهاء الجلسة وفق آلية عمل المتصفح.",
          "تبقى بيانات سجل الزوار وقياس الزيارات في قاعدة البيانات إلى أن يتم حذفها. لا يحدد مستودع المشروع حاليًا مدة احتفاظ معتمدة؛ لذلك يجب على الفريق تحديد مدة مناسبة لكل غرض وتطبيقها، ثم حذف البيانات أو جعلها مجهولة الهوية عند انتهائها.",
        ],
        bullets: [],
      },
      {
        title: "8. حقوقك ووسيلة الاتصال",
        paragraphs: [
          "وفق القواعد المطبقة على حالتك، يمكنك طلب الوصول إلى بياناتك أو تصحيحها أو حذفها، والاعتراض على بعض المعالجات، أو سحب الموافقة عندما تستند المعالجة إليها.",
          "لممارسة حقوقك أو طلب حذف رسالة من سجل الزوار، يرجى التواصل مع الفريق عبر قناة الاتصال الرسمية للمشروع. يجب على الفريق إضافة عنوان اتصال مخصص هنا قبل النشر النهائي. ويمكنك أيضًا اللجوء إلى سلطة الرقابة المختصة، ومنها الهيئة الوطنية لحماية المعطيات الشخصية في تونس، وفق الشروط القانونية.",
        ],
        bullets: [],
      },
      {
        title: "9. الأمن والتحديثات",
        paragraphs: [
          "يقتصر الوصول الإداري على الأشخاص المصرح لهم، ويستفيد المشروع من ضوابط الوصول التي توفرها الخدمات المستخدمة. ومع ذلك، لا يمكن لأي خدمة عبر الإنترنت ضمان أمن مطلق.",
          "قد يتم تحديث هذه السياسة عند تغيير الوظائف أو عمليات معالجة البيانات. ويُذكر تاريخ التحديث في أعلى الصفحة.",
        ],
        bullets: [],
      },
    ],
    home: "العودة إلى المتحف",
  },
} as const;

export default async function PrivacyPage({ params }: PageProps<"/[lang]/confidentialite">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = copy[lang];

  return (
    <article className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:py-20" dir={lang === "ar" ? "rtl" : "ltr"}>
      <header className="border-b border-stone-200 pb-8">
        <p className="eyebrow text-charcoal">{lang === "fr" ? "Transparence" : "الشفافية"}</p>
        <h1 className="mt-3 font-display text-4xl font-semibold leading-tight sm:text-5xl">{t.title}</h1>
        <p className="mt-5 max-w-3xl text-lg leading-relaxed text-charcoal/80">{t.intro}</p>
        <p className="mt-4 text-xs text-grey-500">{t.updated}</p>
      </header>

      <aside className="mt-8 rounded-lg border border-brass-500/50 bg-brass-500/10 p-5" aria-labelledby="privacy-transparency">
        <h2 id="privacy-transparency" className="font-semibold text-navy-900">{t.transparencyTitle}</h2>
        <p className="mt-2 text-sm leading-relaxed text-charcoal/80">{t.transparency}</p>
      </aside>

      <div className="mt-10 space-y-10">
        {t.sections.map((section) => (
          <section key={section.title}>
            <h2 className="font-display text-2xl font-semibold">{section.title}</h2>
            <div className="mt-3 space-y-3 text-sm leading-7 text-charcoal/85">
              {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              {section.bullets.length > 0 && (
                <ul className="list-disc space-y-2 ps-6">
                  {section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
                </ul>
              )}
            </div>
          </section>
        ))}
      </div>

      <nav className="mt-12 border-t border-stone-200 pt-6" aria-label={lang === "fr" ? "Navigation de la page" : "التنقل في الصفحة"}>
        <Link href={`/${lang}`} className="inline-flex rounded-full bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-700">
          {t.home}
        </Link>
      </nav>
    </article>
  );
}
