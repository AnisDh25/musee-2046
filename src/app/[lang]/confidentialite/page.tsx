import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AnalyticsPreferences } from "@/components/AnalyticsConsent";
import { isLocale } from "@/i18n/dict";

const copy = {
  fr: {
    title: "Politique de confidentialité",
    description: "Informations sur les données utilisées par Musée 2046, les finalités, les choix de mesure d’audience et les droits des visiteurs.",
    intro:
      "Musée 2046 applique un principe de minimisation : le parcours du musée ne nécessite pas de compte visiteur. Cette politique décrit les traitements identifiés dans le code du site au 4 décembre 2026 et les choix proposés.",
    updated: "Version 1.3 · Mise à jour : 4 décembre 2026",
    noticeTitle: "Points qui doivent encore être validés par l’équipe",
    notice:
      "Le nom et les coordonnées du responsable du traitement, un contact permettant d’exercer vos droits, les durées de conservation et les journaux des prestataires restent à confirmer. Le dépôt configure Vercel en région cdg1 (Paris). Il ne prouve pas la région réellement utilisée par le projet Supabase : celle-ci doit être vérifiée dans le tableau de bord de production. La déclaration préalable requise par le droit tunisien, le fondement et la forme du consentement, l’autorisation de transfert à l’étranger et le régime applicable aux données d’enfants doivent être examinés avec l’INPDP et un conseil compétent. Cette page reste une version de travail tant que ces points ne sont pas validés.",
    sections: [
      {
        title: "1. Qui est responsable du traitement ?",
        paragraphs: [
          "Musée 2046 est un musée numérique étudiant réalisé depuis la Tunisie dans le cadre de la Nuit de l’Info 2026. Le dépôt identifie le projet et son équipe, mais ne permet pas d’établir quelle personne physique ou morale assume juridiquement la responsabilité des traitements.",
          "Cette identité, une adresse de contact officielle et, le cas échéant, les coordonnées du délégué à la protection des données doivent être ajoutées par l’équipe. Aucune adresse personnelle n’est publiée sans autorisation.",
        ],
        bullets: [],
      },
      {
        title: "2. Quelles données sont utilisées ?",
        paragraphs: [
          "Livre d’or : lorsque vous choisissez de publier une signature, le site traite le pseudonyme, le texte du message et la date de création. Le formulaire demande une autorisation de publication avant l’envoi, mais la configuration Supabase actuelle ne conserve pas de preuve distincte de cet accord ni de version de politique. Le formulaire ne demande ni nom civil ni adresse e-mail. Le pseudonyme, le message et la date affichée sont visibles par tous les visiteurs.",
          "Mesure des expositions : après votre accord facultatif, le serveur ajoute un événement à la table « vues » avec l’identifiant de l’exposition et l’horodatage créé par la base. Aucun identifiant de visiteur n’est enregistré dans cette table. Un marqueur de session évite de recompter la même exposition dans une même session d’onglet. Le schéma SQL initial fourni dans le dépôt autorise les rôles publics à lire et à insérer des événements dans cette table ; cette permission reste à revoir séparément.",
          "Jeu Cyber Escape : les préférences de personnage, les étapes terminées, les indices, les réponses résolues et l’état de la console sont conservés dans le stockage local de votre navigateur. Lorsqu’une réponse ou un jeton est soumis, il est envoyé au point de terminaison du site /api/escape pour vérification. Le code de cette route vérifie la réponse sans l’enregistrer dans la base de données du musée.",
          "Autres données locales : les options d’accessibilité et les identifiants des souvenirs restaurés sont conservés sur votre appareil. Une donnée de session mémorise également si l’introduction de la porte a déjà été affichée.",
          "Données techniques de connexion : comme tout service web hébergé, les infrastructures techniques peuvent traiter des informations de requête nécessaires à la transmission, à la sécurité et au diagnostic, par exemple l’adresse IP, le type de navigateur, des en-têtes techniques et l’heure de la requête. Les journaux et leurs durées dépendent des paramètres et politiques des fournisseurs ; l’équipe doit les vérifier.",
          "Lecture audio : le bouton d’écoute utilise l’API de synthèse vocale du navigateur ou du système. Le code du site ne demande pas l’accès au microphone et n’enregistre pas votre voix. Le traitement exact du texte par les voix disponibles dépend du navigateur et du système utilisés.",
        ],
        bullets: [],
      },
      {
        title: "3. Pourquoi ces données sont-elles utilisées ?",
        paragraphs: [
          "Les traitements ont des finalités limitées aux fonctions suivantes :",
          "La loi tunisienne prévoit en principe un consentement exprès et écrit pour le traitement des données personnelles, sous réserve des exceptions prévues par la loi (article 27). Le livre d’or et la mesure d’audience proposent des choix distincts, non précochés. Le serveur vérifie le choix effectué dans les parcours du site, mais le code actuel ne conserve pas de preuve de consentement au livre d’or et le schéma SQL initial du dépôt autorise les écritures directes utilisant la clé publique. La validité de la forme électronique et les mesures complémentaires à prévoir doivent être confirmées par le responsable et son conseil.",
        ],
        bullets: [
          "afficher les expositions, les salles, les visites et les contenus bilingues ;",
          "mémoriser sur votre appareil les préférences d’accessibilité, les souvenirs restaurés et la progression du jeu ;",
          "publier dans le livre d’or le pseudonyme et le message que vous avez expressément accepté de rendre publics ;",
          "établir, si vous l’autorisez, un classement des expositions à partir des consultations ;",
          "vérifier les réponses du Cyber Escape et protéger le fonctionnement du service.",
        ],
      },
      {
        title: "4. Livre d’or : publication volontaire",
        paragraphs: [
          "La signature est facultative. Avant l’envoi, une case non cochée par défaut vous demande d’autoriser séparément la publication publique de votre pseudonyme et de votre message. Le parcours normal du site refuse l’envoi si cette case n’est pas cochée. La configuration Supabase actuelle ne conserve toutefois pas l’horodatage ni la version de politique de cet accord.",
          "Le livre d’or utilise la table publique existante : les visiteurs peuvent lire les signatures et les règles RLS du schéma initial du dépôt autorisent les insertions avec la clé publique. Le contrôle de la case est donc appliqué par le parcours de l’application, mais pas comme une restriction distincte au niveau de la base contre les appels directs. Les règles réellement appliquées à la base de production doivent être vérifiées. N’ajoutez pas d’adresse, de numéro de téléphone, d’information médicale, de mot de passe, de donnée sensible ou d’information privée concernant une autre personne.",
          "Vous pouvez demander le retrait d’une signature via le contact officiel du responsable, qui reste à publier.",
        ],
        bullets: [],
      },
      {
        title: "5. Stockage local et mesure d’audience",
        paragraphs: [
          "Le site n’utilise pas de compte visiteur. Les préférences fonctionnelles et la progression du jeu restent sur l’appareil, sauf les réponses du Cyber Escape envoyées au serveur pour vérification. Les stockages du navigateur ne sont pas des cookies publicitaires ; ils peuvent néanmoins relever des règles applicables à l’accès aux informations d’un terminal.",
          "La mesure d’audience est désactivée par défaut. La bannière affichée lors de la première visite propose « Autoriser » ou « Refuser ». Votre choix est conservé sur cet appareil pendant 180 jours et également dans un cookie HttpOnly de même durée, inaccessible aux scripts du navigateur, afin que le serveur puisse vérifier l’autorisation avant d’enregistrer une consultation. Le refus ne bloque aucune page et ne limite aucune fonctionnalité du musée. Vous pouvez modifier votre choix dans le panneau ci-dessous.",
          "Si vous retirez votre accord, le parcours normal du site cesse d’envoyer de nouveaux événements. Les événements déjà enregistrés contiennent l’exposition et l’heure, mais aucun identifiant de visiteur permettant de retrouver vos consultations personnelles. Le schéma SQL initial fourni dans le dépôt autorise aussi les écritures publiques directes : le contrôle de consentement est donc appliqué par l’application et non imposé à tous les appels possibles à la base.",
          "Aucun outil publicitaire, pixel de publicité ou SDK externe de mesure d’audience n’a été identifié dans le code applicatif examiné. La configuration réellement chargée en production doit néanmoins être vérifiée.",
        ],
        bullets: [],
      },
      {
        title: "6. Qui reçoit les données ?",
        paragraphs: [
          "Les messages du livre d’or sont accessibles aux visiteurs du site parce que leur publication est précisément l’objet de cette fonctionnalité. Les membres de l’équipe qui disposent d’un accès autorisé peuvent administrer les contenus.",
          "Vercel fournit l’hébergement de l’application ; le dépôt configure la région cdg1 (Paris), à confirmer dans les paramètres du projet de production. Supabase peut héberger les données lorsque la base est configurée, mais sa région réelle n’est pas vérifiable depuis le code : l’équipe doit la relever dans le tableau de bord Supabase et confirmer les éventuels accès de support ainsi que les journaux techniques.",
          "Le site expose aussi une interface technique /api/mcp protégée par un jeton d’accès. Elle est destinée à des clients ou assistants autorisés, peut consulter les contenus du musée et peut soumettre une signature au livre d’or uniquement après confirmation explicite du texte et de sa publication publique. Elle n’est pas déclenchée automatiquement par la simple navigation d’un visiteur.",
          "Aucun transfert vers une plateforme publicitaire ou un réseau social n’est prévu par les fonctionnalités actuellement identifiées. Les prestataires techniques restent soumis à leurs propres conditions et politiques de confidentialité.",
        ],
        bullets: [],
      },
      {
        title: "7. Hébergement à l’étranger et formalités",
        paragraphs: [
          "Le dépôt configure Vercel en région cdg1 (Paris). La région réelle de Supabase n’est pas vérifiable depuis le code et doit être relevée dans le tableau de bord du projet. L’équipe doit également identifier les pays où les données sont hébergées ou accessibles, y compris les éventuels accès de support.",
          "La loi organique tunisienne n° 2004-63 prévoit notamment une déclaration préalable pour les traitements entrant dans son champ (article 7), encadre le consentement (article 27) et les transferts à l’étranger (articles 51 et 52). Ces derniers supposent notamment un niveau de protection adéquat du pays destinataire et, dans tous les cas, une autorisation de l’INPDP. L’équipe doit vérifier les formalités applicables au projet ; la présence de serveurs à Paris ne constitue pas en elle-même une autorisation.",
          "Le RGPD s’applique notamment si le responsable ou le sous-traitant dispose d’un établissement dans l’Union et traite les données dans le cadre de ses activités, ou si un responsable établi hors de l’Union propose des biens ou services à des personnes qui s’y trouvent, ou suit leur comportement dans l’Union (article 3). La seule accessibilité du site depuis l’UE, sa langue française ou l’hébergement en France ne suffisent pas à eux seuls. Si le RGPD s’applique, l’article 13 impose notamment d’indiquer l’identité et les coordonnées du responsable, les finalités et bases juridiques, les destinataires, les transferts, les durées de conservation et les droits.",
        ],
        bullets: [],
      },
      {
        title: "8. Combien de temps les données sont-elles conservées ?",
        paragraphs: [
          "localStorage : les préférences d’accessibilité, les souvenirs restaurés et la progression du jeu restent sur l’appareil jusqu’à leur suppression par vous-même ou par le navigateur. Le choix de mesure d’audience expire après 180 jours, sauf si vous le modifiez avant.",
          "sessionStorage : le marqueur de l’introduction et le marqueur anti-comptage des expositions sont conservés pendant la session du navigateur, selon le comportement de celui-ci.",
          "Base de données : les signatures du livre d’or et les événements de consultation (identifiant d’exposition et horodatage, sans identifiant de visiteur) restent conservés jusqu’à leur suppression manuelle ; aucune suppression automatique ni durée maximale n’est actuellement implémentée. Le responsable doit fixer une durée de conservation et une procédure de suppression adaptées, puis les appliquer. Ces durées ne sont pas encore définies dans le projet.",
          "L’article 45 de la loi tunisienne n° 2004-63 prévoit la destruction des données à l’expiration de la durée fixée dans la déclaration ou l’autorisation, lorsque les finalités sont réalisées ou lorsque les données deviennent inutiles. Aucune durée de suppression automatique du livre d’or n’est actuellement implémentée : ce point reste à corriger avant de présenter le traitement comme conforme. Les journaux des prestataires ont des durées propres à confirmer dans les paramètres et politiques de Vercel, Supabase et des autres fournisseurs.",
        ],
        bullets: [],
      },
      {
        title: "9. Vos choix et vos droits",
        paragraphs: [
          "Vous pouvez refuser la mesure d’audience ou retirer votre accord à tout moment depuis les réglages ci-dessous. Ce choix n’a aucun effet sur l’accès au musée. Votre choix de mesure d’audience expire au bout de 180 jours ; vous pouvez aussi effacer les données locales depuis les paramètres de votre navigateur, ce qui réinitialisera certaines préférences et la progression du Cyber Escape.",
          "La loi tunisienne n° 2004-63 reconnaît notamment le droit d’accéder aux données et de les compléter, rectifier, mettre à jour ou effacer lorsqu’elles sont inexactes, équivoques ou traitées illicitement (article 32). Vous pouvez également retirer un consentement et vous opposer à un traitement dans les conditions prévues par la loi. Pour une signature du livre d’or, vous pouvez demander le retrait de sa publication. Les événements de consultation ne comportent aucun identifiant de visiteur et ne peuvent donc pas être rattachés à une personne déterminée par le site.",
          "Pour exercer ces droits, une adresse de contact officielle du responsable doit être ajoutée ici par l’équipe. Elle ne figure pas encore dans le dépôt. Vous pouvez également vous informer auprès de l’Instance Nationale de Protection des Données Personnelles (INPDP) en Tunisie.",
        ],
        bullets: [],
      },
      {
        title: "10. Enfants, sécurité et décisions automatisées",
        paragraphs: [
          "Le site ne demande pas de compte ni de date de naissance et aucun parcours de consentement parental n’est intégré. L’article 28 de la loi tunisienne n° 2004-63 prévoit que le traitement de données personnelles concernant un enfant requiert le consentement de son tuteur et l’autorisation du juge de la famille. Le projet ne doit donc pas solliciter de données personnelles d’enfants tant que le responsable n’a pas obtenu un avis juridique sur les autorisations et procédures applicables. Les journaux techniques pouvant concerner des visiteurs mineurs doivent également être examinés avec les prestataires et le conseil juridique.",
          "Le schéma SQL initial fourni dans le dépôt définit les règles RLS suivantes : les contenus du musée et du livre d’or sont publiquement lisibles, les insertions publiques dans le livre d’or et la table « vues » sont autorisées, et aucun champ de preuve du consentement au livre d’or n’est stocké. Le parcours applicatif vérifie les choix exprimés dans son interface, mais ces vérifications ne remplacent pas une restriction RLS dédiée. Les événements de consultation stockent l’exposition et l’horodatage, sans identifiant de visiteur. Les règles réellement appliquées à la base de production n’ont pas été vérifiées depuis le dépôt.",
          "Le musée ne réalise pas de profilage des visiteurs ni de décision automatisée produisant un effet juridique ou un effet similaire à leur égard. Le classement des expositions les plus consultées est calculé à partir des événements de la table « vues ».",
          "Cette politique sera mise à jour si les traitements changent. La version et la date figurent en haut de page.",
        ],
        bullets: [],
      },
    ],
    storageTitle: "Stockage utilisé dans votre navigateur",
    storageIntro: "Voici les clés de stockage applicatif identifiées dans le code et leur usage. Elles ne sont pas envoyées ensemble à une base de données.",
    storage: [
      ["localStorage · musee2046-a11y", "Préférences d’accessibilité : contraste, taille, lisibilité et réduction des animations."],
      ["localStorage · musee2046-restored", "Identifiants des souvenirs ou expositions que vous avez restaurés."],
      ["localStorage · escape2046", "Personnage choisi, étapes terminées, indices, réponses résolues et progression du Cyber Escape."],
      ["localStorage · musee2046-analytics-consent", "Votre choix « Autoriser » ou « Refuser », conservé sur l’appareil pendant 180 jours."],
      ["Cookie HttpOnly · musee2046-analytics-consent", "Choix et horodatage du clic, inaccessibles au JavaScript du navigateur et vérifiés par le serveur avant tout comptage ; durée maximale de 180 jours, renouvelée lors d’un nouveau choix."],
      ["sessionStorage · door-seen", "Mémorise que l’introduction animée de la porte a déjà été affichée dans cette session."],
      ["sessionStorage · vue-[id]", "Évite de recompter plusieurs fois la même exposition dans une même session d’onglet, lorsque vous avez autorisé la mesure."],
    ],
    referencesTitle: "Textes et informations de référence",
    law: "Consulter la loi organique tunisienne n° 2004-63 du 27 juillet 2004 (texte en français).",
    inpdp: "Site de l’Instance Nationale de Protection des Données Personnelles (INPDP).",
    gdpr: "Consulter le règlement (UE) 2016/679 (RGPD), notamment ses articles 3 et 13.",
    cnil: "Consulter les règles de la CNIL sur les cookies et traceurs.",
    legal: "Mentions légales",
    home: "Retour au musée",
  },
  ar: {
    title: "سياسة الخصوصية",
    description: "معلومات حول البيانات التي يستخدمها متحف 2046 وأغراض استخدامها وخيارات قياس الزيارات وحقوق الزوار.",
    intro:
      "يعتمد متحف 2046 مبدأ تقليل البيانات: لا يتطلب تصفح المتحف إنشاء حساب للزائر. وتصف هذه السياسة المعالجات المحددة في شيفرة الموقع بتاريخ 4 ديسمبر 2026 والخيارات المتاحة.",
    updated: "الإصدار 1.3 · آخر تحديث: 4 ديسمبر 2026",
    noticeTitle: "نقاط لا يزال على الفريق تأكيدها",
    notice:
      "لا يمكن التحقق من هوية المسؤول عن المعالجة وبيانات اتصاله أو وسيلة ممارسة الحقوق أو مدد الاحتفاظ أو سجلات مزودي الخدمات من مستودع المشروع. يضبط المستودع استضافة Vercel في المنطقة cdg1 (باريس)، ويجب تأكيدها في إعدادات الإنتاج. أما المنطقة الفعلية لخدمة Supabase فلا يمكن التحقق منها من الشيفرة، ويتعين على الفريق مراجعتها في لوحة تحكم الإنتاج. كما يجب مراجعة التصريح المسبق والأساس القانوني وشكل الموافقة وترخيص النقل إلى الخارج والنظام القانوني لمعالجة بيانات الأطفال مع الهيئة الوطنية لحماية المعطيات الشخصية ومستشار مختص. وتظل هذه الصفحة نسخة عمل إلى حين تأكيد هذه النقاط.",
    sections: [
      {
        title: "1. من المسؤول عن معالجة البيانات؟",
        paragraphs: [
          "متحف 2046 متحف رقمي طلابي أُنجز من تونس في إطار ليلة الإعلامية 2026. يحدد المستودع المشروع وفريقه، لكنه لا يحدد الشخص الطبيعي أو المعنوي الذي يتحمل قانونيًا مسؤولية المعالجة.",
          "يتعين على الفريق إضافة هوية المسؤول ووسيلة اتصال رسمية، وبيانات مسؤول حماية البيانات عند الاقتضاء. لم تتم إضافة أي عنوان شخصي دون موافقة صاحبه.",
        ],
        bullets: [],
      },
      {
        title: "2. ما البيانات التي تُستخدم؟",
        paragraphs: [
          "سجل الزوار: عند اختيارك نشر توقيع، يعالج الموقع الاسم المستعار ونص الرسالة وتاريخ إنشائها. يطلب النموذج موافقة على النشر قبل الإرسال، لكن إعداد Supabase الحالي لا يحتفظ بإثبات مستقل لهذه الموافقة أو بإصدار السياسة المرتبط بها. لا يطلب النموذج الاسم الحقيقي أو البريد الإلكتروني. ويظهر للزوار الاسم المستعار والرسالة والتاريخ المعروض.",
          "قياس مشاهدة المعارض: بعد موافقتك الاختيارية، يضيف الخادم حدثًا إلى جدول «vues» يتضمن معرّف المعرض والتوقيت الذي تنشئه قاعدة البيانات. ولا يُسجل في هذا الجدول معرّف للزائر. ويمنع مؤشر الجلسة احتساب المعرض نفسه أكثر من مرة خلال جلسة علامة التبويب الواحدة. ويسمح مخطط SQL الأولي الموجود في المستودع للأدوار العامة بقراءة أحداث هذا الجدول وإضافتها؛ ويجب مراجعة هذا الإذن بصورة مستقلة.",
          "لعبة الهروب السيبراني: تُحفظ الشخصية المختارة والمراحل المكتملة والتلميحات والإجابات المحلولة وحالة وحدة التحكم في التخزين المحلي للمتصفح. وعند إرسال إجابة أو رمز، يُرسل إلى نقطة النهاية /api/escape للتحقق منه. وتتحقق الشيفرة من الإجابة دون تسجيلها في قاعدة بيانات المتحف.",
          "بيانات محلية أخرى: تُحفظ خيارات إمكانية النفاذ ومعرّفات الذكريات المستعادة على جهازك. كما تحفظ بيانات الجلسة ما إذا كانت مقدمة الباب قد عُرضت من قبل.",
          "بيانات الاتصال التقنية: قد تعالج البنية التحتية للاستضافة معلومات الطلب اللازمة للنقل والأمن وتشخيص الأعطال، مثل عنوان IP ونوع المتصفح وبعض ترويسات الاتصال ووقت الطلب. وتعتمد السجلات ومدد الاحتفاظ بها على إعدادات وسياسات مزودي الخدمات، ويتعين على الفريق التحقق منها.",
          "القراءة الصوتية: يستخدم زر الاستماع واجهة تحويل النص إلى كلام في المتصفح أو نظام التشغيل. لا تطلب شيفرة الموقع الوصول إلى الميكروفون ولا تسجل صوتك. وتعتمد كيفية معالجة النص على الأصوات التي يوفرها المتصفح والنظام.",
        ],
        bullets: [],
      },
      {
        title: "3. لماذا تُستخدم هذه البيانات؟",
        paragraphs: [
          "تقتصر أغراض المعالجة على الوظائف التالية:",
          "ينص القانون التونسي، من حيث المبدأ، على أن معالجة المعطيات الشخصية تتطلب موافقة صريحة وكتابية، مع مراعاة الاستثناءات القانونية (الفصل 27). ويتيح سجل الزوار وقياس الزيارات اختيارين مستقلين غير محددين مسبقًا. ويتحقق الخادم من الاختيار ضمن مسارات الموقع، لكن الشيفرة الحالية لا تحتفظ بإثبات موافقة مستقل لسجل الزوار، كما يسمح مخطط SQL الأولي في المستودع بعمليات الإدراج المباشرة باستخدام المفتاح العام. ويجب على المسؤول ومستشاره التحقق من صلاحية شكل الموافقة الإلكتروني والتدابير الإضافية المطلوبة.",
        ],
        bullets: [
          "عرض المعارض والقاعات والجولات والمحتوى باللغتين؛",
          "حفظ إعدادات إمكانية النفاذ والذكريات المستعادة وتقدم اللعبة على جهازك؛",
          "نشر الاسم المستعار والرسالة اللذين وافقت صراحة على عرضهما في سجل الزوار؛",
          "إعداد ترتيب للمعارض استنادًا إلى الزيارات، إذا وافقت على ذلك؛",
          "التحقق من إجابات لعبة الهروب وحماية تشغيل الخدمة.",
        ],
      },
      {
        title: "4. سجل الزوار: النشر اختياري",
        paragraphs: [
          "المشاركة في سجل الزوار اختيارية. قبل الإرسال، يطلب منك مربع غير محدد مسبقًا الموافقة على نشر اسمك المستعار ورسالتك للعموم بصورة مستقلة. ويرفض مسار الموقع إرسال التوقيع إذا لم تحدد هذا المربع. لكن إعداد Supabase الحالي لا يحفظ توقيت هذه الموافقة أو إصدار السياسة المرتبط بها.",
          "يستخدم سجل الزوار جدول Supabase العام الموجود: يستطيع الزوار قراءة التوقيعات، وتسمح قواعد RLS في المخطط الأولي للمشروع بالإدراج باستخدام المفتاح العام. لذلك يُطبّق التحقق من المربع في مسار التطبيق، وليس كقيد منفصل في قاعدة البيانات يمنع الطلبات المباشرة. ويجب التحقق من القواعد المطبقة فعليًا في قاعدة الإنتاج. لا تضف عنوانًا أو رقم هاتف أو معلومات طبية أو كلمة مرور أو بيانات حساسة أو معلومات خاصة بشخص آخر.",
          "يمكنك طلب إزالة توقيعك عبر وسيلة الاتصال الرسمية للمسؤول، التي لا يزال يتعين على الفريق نشرها.",
        ],
        bullets: [],
      },
      {
        title: "5. التخزين المحلي وقياس الزيارات",
        paragraphs: [
          "لا يستخدم الموقع حسابًا للزائر. تبقى الإعدادات الوظيفية وتقدم اللعبة على جهازك، باستثناء إجابات لعبة الهروب التي تُرسل إلى الخادم للتحقق منها. ولا تُستخدم تقنيات التخزين في المتصفح لأغراض الإعلانات، لكنها قد تخضع للقواعد المتعلقة بالوصول إلى معلومات الجهاز.",
          "قياس الزيارات معطّل افتراضيًا. وتتيح اللافتة التي تظهر في الزيارة الأولى اختيار «موافقة» أو «رفض». يُحفظ اختيارك على هذا الجهاز لمدة 180 يومًا، كما يُحفظ في ملف تعريف ارتباط HttpOnly بالمدة نفسها، لا تستطيع نصوص المتصفح قراءته، حتى يتمكن الخادم من التحقق من الموافقة قبل تسجيل الزيارة. ولا يمنع الرفض فتح أي صفحة أو استخدام أي وظيفة في المتحف. ويمكنك تغيير اختيارك من الإعدادات أدناه.",
          "عند سحب الموافقة، يتوقف مسار الموقع المعتاد عن إرسال أحداث جديدة. وتحتوي الأحداث المسجلة سابقًا على معرّف المعرض والتوقيت، دون معرّف للزائر يمكن من خلاله تحديد زياراتك الشخصية. كما يسمح مخطط SQL الأولي الموجود في المستودع بالإدراج العام المباشر؛ لذلك يطبق التطبيق التحقق من الموافقة، لكنه لا يفرضه على كل طلب ممكن إلى قاعدة البيانات.",
          "لم يتم العثور في الشيفرة التطبيقية التي تمت مراجعتها على أداة إعلانية أو بكسل إعلاني أو مكتبة خارجية لقياس الزيارات. ومع ذلك، يجب التحقق من الإعدادات المحمّلة فعليًا في بيئة الإنتاج.",
        ],
        bullets: [],
      },
      {
        title: "6. من يتلقى البيانات؟",
        paragraphs: [
          "يستطيع زوار الموقع الاطلاع على رسائل سجل الزوار لأن النشر هو الغرض من هذه الوظيفة. ويمكن لأعضاء الفريق الذين لديهم صلاحية الوصول إدارة المحتوى.",
          "توفر Vercel استضافة التطبيق؛ ويضبط المستودع منطقة cdg1 (باريس)، مع ضرورة تأكيدها في إعدادات الإنتاج. وقد تستضيف Supabase البيانات عند إعداد قاعدة البيانات، لكن لا يمكن التحقق من منطقتها الفعلية من الشيفرة، لذا يجب على الفريق مراجعتها في لوحة تحكم الإنتاج وتأكيد سجلات الاتصال ووسائل وصول فرق الدعم.",
          "يوفر الموقع أيضًا واجهة تقنية /api/mcp محمية برمز وصول. وهي مخصصة للعملاء أو المساعدين المصرح لهم، ويمكنها قراءة محتوى المتحف وإرسال توقيع إلى سجل الزوار فقط بعد التأكيد الصريح للنص ولنشره للعموم. ولا تُفعّل هذه الواجهة تلقائيًا بمجرد تصفح الزائر للموقع.",
          "لا تتضمن الوظائف المحددة حاليًا نقل البيانات إلى منصة إعلانية أو شبكة اجتماعية. ويظل مزودو الخدمات التقنية خاضعين لشروطهم وسياسات الخصوصية الخاصة بهم.",
        ],
        bullets: [],
      },
      {
        title: "7. الاستضافة خارج تونس والإجراءات القانونية",
        paragraphs: [
          "يضبط المستودع استضافة Vercel في المنطقة cdg1 (باريس). أما المنطقة الفعلية لخدمة Supabase فلا يمكن التحقق منها من الشيفرة، ويتعين على الفريق مراجعتها في لوحة تحكم الإنتاج. كما يجب تحديد البلدان التي تُستضاف فيها البيانات أو يمكن الوصول إليها، بما في ذلك وصول فرق الدعم.",
          "ينص القانون الأساسي التونسي عدد 2004-63 على تصريح مسبق لبعض عمليات المعالجة (الفصل 7)، وينظم الموافقة (الفصل 27) ونقل المعطيات إلى الخارج (الفصلان 51 و52). ويشترط النقل إلى الخارج مستوى حماية مناسبًا في البلد المستقبل وترخيصًا من الهيئة الوطنية لحماية المعطيات الشخصية في جميع الحالات. يجب على الفريق التحقق من الإجراءات المنطبقة على المشروع؛ فوجود الخوادم في باريس لا يمثل بحد ذاته ترخيصًا.",
          "تنطبق اللائحة العامة لحماية البيانات في الاتحاد الأوروبي (RGPD)، على وجه الخصوص، إذا كان المسؤول أو المعالج له مؤسسة في الاتحاد وتتم المعالجة في إطار أنشطتها، أو إذا كان مسؤول خارج الاتحاد يعرض سلعًا أو خدمات لأشخاص موجودين فيه، أو يتابع سلوكهم داخل الاتحاد (الفصل 3). ولا يكفي مجرد إمكانية الوصول إلى الموقع من الاتحاد أو استعمال الفرنسية أو الاستضافة في فرنسا وحدها. وإذا انطبقت اللائحة، يفرض الفصل 13 تقديم معلومات تشمل هوية المسؤول وبيانات الاتصال به وأغراض المعالجة وأسسها القانونية والجهات المستلمة وعمليات النقل ومدد الاحتفاظ والحقوق.",
        ],
        bullets: [],
      },
      {
        title: "8. مدة الاحتفاظ بالبيانات",
        paragraphs: [
          "localStorage: تبقى إعدادات إمكانية النفاذ والذكريات المستعادة وتقدم اللعبة على الجهاز إلى أن تحذفها أنت أو المتصفح. وتنتهي صلاحية اختيار قياس الزيارات بعد 180 يومًا ما لم تغيّره قبل ذلك.",
          "sessionStorage: يبقى مؤشر المقدمة ومؤشر منع تكرار احتساب المعارض خلال جلسة المتصفح، وفق سلوك المتصفح.",
          "قاعدة البيانات: تبقى توقيعات سجل الزوار وأحداث الزيارة (معرّف المعرض والتوقيت، دون معرّف للزائر) محفوظة إلى حين حذفها يدويًا؛ ولا توجد حاليًا آلية حذف تلقائي أو مدة قصوى محددة. ويتعين على المسؤول تحديد مدة احتفاظ مناسبة وإجراء حذف واضح ثم تطبيقهما. لم يتم تحديد هذه المدد بعد في المشروع.",
          "ينص الفصل 45 من القانون التونسي عدد 2004-63 على إتلاف المعطيات عند انتهاء المدة المحددة في التصريح أو الترخيص، أو عند تحقيق الأغراض التي جُمعت من أجلها، أو عندما تصبح غير لازمة. ولا توجد حاليًا آلية حذف تلقائي لتوقيعات سجل الزوار؛ لذلك تبقى هذه نقطة يجب معالجتها قبل اعتبار المعالجة مطابقة. أما سجلات مزودي الخدمات فلها مدد خاصة يجب التحقق منها في إعدادات وسياسات Vercel وSupabase وأي مزود آخر.",
        ],
        bullets: [],
      },
      {
        title: "9. اختياراتك وحقوقك",
        paragraphs: [
          "يمكنك رفض قياس الزيارات أو سحب موافقتك في أي وقت من الإعدادات أدناه. ولا يؤثر ذلك على إمكانية دخول المتحف. وتنتهي صلاحية اختيار قياس الزيارات بعد 180 يومًا. كما يمكنك حذف البيانات المحلية من إعدادات المتصفح، لكن ذلك قد يعيد ضبط بعض التفضيلات وتقدم لعبة الهروب السيبراني.",
          "ينص القانون التونسي عدد 2004-63 على حق الاطلاع على المعطيات، وحق إتمامها أو تصحيحها أو تحيينها أو محوها عندما تكون غير دقيقة أو ملتبسة أو تعالج بصورة غير قانونية (الفصل 32). ويمكنك كذلك سحب الموافقة والاعتراض على المعالجة في الحالات التي يحددها القانون. وبالنسبة إلى توقيع سجل الزوار، يمكنك طلب إيقاف نشره. ولا تتضمن أحداث الزيارة معرّفًا للزائر يمكن من خلاله ربطها بشخص محدد عبر الموقع.",
          "لممارسة هذه الحقوق، يجب على الفريق إضافة عنوان اتصال رسمي بالمسؤول إلى هذه الصفحة. وهو غير موجود حاليًا في المستودع. ويمكنك أيضًا الاستعلام لدى الهيئة الوطنية لحماية المعطيات الشخصية في تونس.",
        ],
        bullets: [],
      },
      {
        title: "10. الأطفال والأمن والقرارات الآلية",
        paragraphs: [
          "لا يطلب الموقع إنشاء حساب أو إدخال تاريخ الميلاد، ولا يتضمن مسارًا للحصول على موافقة الولي. وينص الفصل 28 من القانون التونسي عدد 2004-63 على أن معالجة المعطيات الشخصية المتعلقة بطفل تستوجب موافقة وليه وإذن قاضي الأسرة. لذلك يجب ألا يطلب المشروع بيانات شخصية تخص الأطفال قبل أن يتحقق المسؤول قانونيًا من التراخيص والإجراءات اللازمة. كما ينبغي مراجعة سجلات الاتصال التقنية التي قد تشمل زوارًا قُصّرًا مع مزودي الخدمات والمستشار القانوني.",
          "يحدد مخطط SQL الأولي الموجود في المستودع قواعد RLS التالية: محتوى المتحف وسجل الزوار قابلان للقراءة العامة، كما يُسمح بالإدراج العام في سجل الزوار وجدول «vues»، ولا يُخزّن حقل مستقل لإثبات موافقة النشر. ويتحقق مسار التطبيق من الاختيارات التي تتم عبر الواجهة، لكن هذه الفحوص لا تحل محل قيد RLS مخصص. وتخزن أحداث الزيارة معرّف المعرض والتوقيت دون معرّف للزائر. ولم يتم التحقق من القواعد المطبقة فعليًا في قاعدة الإنتاج من خلال المستودع.",
          "لا ينشئ المتحف ملفات تعريف للزوار ولا يتخذ قرارات آلية ذات آثار قانونية أو آثار مماثلة عليهم. ويُحسب ترتيب المعارض الأكثر مشاهدة من أحداث جدول «vues».",
          "سيتم تحديث هذه السياسة إذا تغيرت المعالجات. ويظهر الإصدار وتاريخ التحديث في أعلى الصفحة.",
        ],
        bullets: [],
      },
    ],
    storageTitle: "التخزين المستخدم في متصفحك",
    storageIntro: "فيما يلي مفاتيح التخزين التي تم تحديدها في شيفرة التطبيق والغرض منها. ولا تُرسل هذه المفاتيح مجتمعة إلى قاعدة بيانات.",
    storage: [
      ["localStorage · musee2046-a11y", "إعدادات إمكانية النفاذ: التباين والحجم وسهولة القراءة وتقليل الحركة."],
      ["localStorage · musee2046-restored", "معرّفات الذكريات أو المعارض التي قمت باستعادتها."],
      ["localStorage · escape2046", "الشخصية المختارة والمراحل المكتملة والتلميحات والإجابات المحلولة وتقدم لعبة الهروب."],
      ["localStorage · musee2046-analytics-consent", "اختيارك «موافقة» أو «رفض» محفوظ على الجهاز لمدة 180 يومًا."],
      ["Cookie HttpOnly · musee2046-analytics-consent", "الاختيار وتوقيت النقر عليه؛ لا تستطيع JavaScript في المتصفح قراءته، ويتحقق منه الخادم قبل احتساب أي زيارة. مدة صلاحيته القصوى 180 يومًا وتتجدد عند تغيير الاختيار."],
      ["sessionStorage · door-seen", "يتذكر أن مقدمة الباب المتحركة قد عُرضت خلال الجلسة الحالية."],
      ["sessionStorage · vue-[id]", "يمنع احتساب المعرض نفسه عدة مرات خلال جلسة علامة تبويب واحدة، عند الموافقة على القياس."],
    ],
    referencesTitle: "النصوص والمعلومات المرجعية",
    law: "الاطلاع على القانون الأساسي التونسي عدد 2004-63 المؤرخ في 27 جويلية 2004 (النص بالفرنسية).",
    inpdp: "موقع الهيئة الوطنية لحماية المعطيات الشخصية (INPDP).",
    gdpr: "الاطلاع على اللائحة الأوروبية 2016/679 (RGPD)، ولا سيما الفصلين 3 و13.",
    cnil: "الاطلاع على إرشادات CNIL بشأن ملفات تعريف الارتباط وأدوات التتبع.",
    legal: "البيانات القانونية",
    home: "العودة إلى المتحف",
  },
} as const;

export async function generateMetadata({ params }: PageProps<"/[lang]/confidentialite">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return { title: copy[lang].title, description: copy[lang].description };
}

export default async function PrivacyPage({ params }: PageProps<"/[lang]/confidentialite">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = copy[lang];

  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:py-16" dir={lang === "ar" ? "rtl" : "ltr"}>
      <header className="border-b border-stone-200 pb-8">
        <p className="eyebrow text-charcoal">{lang === "fr" ? "Transparence et choix" : "الشفافية والاختيار"}</p>
        <h1 className="mt-3 font-display text-4xl font-semibold leading-tight text-navy-900 sm:text-5xl">{t.title}</h1>
        <p className="mt-5 max-w-3xl text-base leading-relaxed text-charcoal/80">{t.intro}</p>
        <p className="mt-4 text-xs text-grey-500">{t.updated}</p>
      </header>

      <aside className="mt-8 rounded-lg border border-brass-500/50 bg-brass-500/10 p-5" aria-labelledby="privacy-notice">
        <h2 id="privacy-notice" className="font-semibold text-navy-900">{t.noticeTitle}</h2>
        <p className="mt-2 text-sm leading-relaxed text-charcoal/85">{t.notice}</p>
      </aside>

      <div className="mt-10 space-y-10">
        {t.sections.map((section) => (
          <section key={section.title}>
            <h2 className="font-display text-2xl font-semibold text-navy-900">{section.title}</h2>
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

      <section className="mt-12" aria-labelledby="storage-title">
        <h2 id="storage-title" className="font-display text-2xl font-semibold text-navy-900">{t.storageTitle}</h2>
        <p className="mt-2 text-sm leading-7 text-charcoal/80">{t.storageIntro}</p>
        <div className="mt-4 overflow-x-auto rounded-lg border border-stone-200 bg-white">
          <table className="w-full min-w-[36rem] border-collapse text-start text-sm">
            <thead className="bg-stone-100">
              <tr>
                <th scope="col" className="p-3 text-start font-semibold text-navy-900">{lang === "fr" ? "Stockage" : "نوع التخزين"}</th>
                <th scope="col" className="p-3 text-start font-semibold text-navy-900">{lang === "fr" ? "Utilisation" : "الغرض من الاستخدام"}</th>
              </tr>
            </thead>
            <tbody>
              {t.storage.map(([name, purpose]) => (
                <tr key={name} className="border-t border-stone-200 align-top">
                  <th scope="row" className="p-3 text-start font-mono text-xs font-medium text-charcoal">{name}</th>
                  <td className="p-3 leading-relaxed text-charcoal/80">{purpose}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <AnalyticsPreferences lang={lang} />

      <section className="mt-12 border-t border-stone-200 pt-8" aria-labelledby="privacy-references">
        <h2 id="privacy-references" className="font-display text-xl font-semibold text-navy-900">{t.referencesTitle}</h2>
        <ul className="mt-3 space-y-2 text-sm leading-relaxed">
          <li>
            <a
              href="https://www.justice.gov.tn/fileadmin/medias/organisation_juridictionelle/Loi2004_63fr.pdf"
              target="_blank"
              rel="noreferrer"
              className="text-museum-blue underline underline-offset-4 hover:text-navy-900"
            >
              {t.law}
            </a>
          </li>
          <li>
            <a href="https://www.inpdp.tn/" target="_blank" rel="noreferrer" className="text-museum-blue underline underline-offset-4 hover:text-navy-900">
              {t.inpdp}
            </a>
          </li>
          <li>
            <a href="https://eur-lex.europa.eu/eli/reg/2016/679/oj/fra" target="_blank" rel="noreferrer" className="text-museum-blue underline underline-offset-4 hover:text-navy-900">
              {t.gdpr}
            </a>
          </li>
          <li>
            <a href="https://www.cnil.fr/fr/cookies-et-autres-traceurs/que-dit-la-loi" target="_blank" rel="noreferrer" className="text-museum-blue underline underline-offset-4 hover:text-navy-900">
              {t.cnil}
            </a>
          </li>
        </ul>
      </section>

      <nav className="mt-10 flex flex-wrap gap-5 border-t border-stone-200 pt-6" aria-label={lang === "fr" ? "Navigation de la page" : "التنقل في الصفحة"}>
        <Link href={`/${lang}/mentions-legales`} className="text-sm font-semibold text-museum-blue underline underline-offset-4">{t.legal}</Link>
        <Link href={`/${lang}`} className="text-sm font-semibold text-museum-blue underline underline-offset-4">{t.home}</Link>
      </nav>
    </article>
  );
}
