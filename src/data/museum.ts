// Source unique des contenus du musée (seed Supabase + fallback hors-ligne).
// Les expositions 2006–2026 sont réelles ; celles de 2027–2046 sont des « souvenirs du futur » imaginés.

export type Locale = "fr" | "ar";
export type T = Record<Locale, string>;

export type Salle = {
  slug: string;
  nom: T;
  description: T;
  couleur: string; // classe/token Tailwind
  icone: string;
  ordre: number;
};

export type Exhibit = {
  id: string;
  salle: string;
  annee: number;
  titre: T;
  resume: T;
  histoire: T;
  impact: T;
  inventeurs: T;
  type: "permanente" | "ephemere";
  futur: boolean;
  tags: string[];
};

export type Visite = {
  slug: string;
  titre: T;
  description: T;
  etapes: string[];
};

export const salles: Salle[] = [
  {
    slug: "sante",
    nom: { fr: "Santé & Vivant", ar: "الصحة والحياة" },
    description: {
      fr: "Des vaccins éclair aux organes imprimés : comment l'Humanité a appris à réparer le vivant.",
      ar: "من اللقاحات السريعة إلى الأعضاء المطبوعة: كيف تعلّمت البشرية إصلاح الحياة.",
    },
    couleur: "#3fb68b",
    icone: "🧬",
    ordre: 1,
  },
  {
    slug: "climat",
    nom: { fr: "Climat & Océans", ar: "المناخ والمحيطات" },
    description: {
      fr: "Accords, sauvetages et inventions qui ont permis de refroidir la planète.",
      ar: "اتفاقيات وابتكارات وعمليات إنقاذ ساعدت على تبريد الكوكب.",
    },
    couleur: "#2f7fe0",
    icone: "🌊",
    ordre: 2,
  },
  {
    slug: "espace",
    nom: { fr: "Espace & Univers", ar: "الفضاء والكون" },
    description: {
      fr: "Trous noirs photographiés, ondes gravitationnelles, premiers pas vers une base lunaire.",
      ar: "صور الثقوب السوداء، موجات الجاذبية، والخطوات الأولى نحو قاعدة على القمر.",
    },
    couleur: "#9b7bff",
    icone: "🔭",
    ordre: 3,
  },
  {
    slug: "ia",
    nom: { fr: "IA & Numérique", ar: "الذكاء الاصطناعي والرقمنة" },
    description: {
      fr: "Des machines qui replient les protéines aux IA frugales qui tiennent dans une poche.",
      ar: "من آلات تطوي البروتينات إلى ذكاء اصطناعي مقتصد يتّسع في الجيب.",
    },
    couleur: "#f6c945",
    icone: "🤖",
    ordre: 4,
  },
  {
    slug: "energie",
    nom: { fr: "Énergie", ar: "الطاقة" },
    description: {
      fr: "Soleil, vent, fusion : la grande transition qui a éteint les dernières centrales à charbon.",
      ar: "الشمس والرياح والاندماج: التحوّل الكبير الذي أطفأ آخر محطات الفحم.",
    },
    couleur: "#ff9f43",
    icone: "⚡",
    ordre: 5,
  },
  {
    slug: "societe",
    nom: { fr: "Société & Culture", ar: "المجتمع والثقافة" },
    description: {
      fr: "Savoirs partagés, droits conquis et inventions sociales nées de collectifs passionnés.",
      ar: "معارف مشتركة وحقوق مكتسبة وابتكارات اجتماعية وُلدت من مجموعات شغوفة.",
    },
    couleur: "#d0643f",
    icone: "🤝",
    ordre: 6,
  },
  {
    slug: "tunisie",
    nom: { fr: "Tunisie 2046", ar: "تونس 2046" },
    description: {
      fr: "De Carthage aux étoiles : les réussites tunisiennes, d'hier et de demain.",
      ar: "من قرطاج إلى النجوم: نجاحات تونسية، من الأمس والغد.",
    },
    couleur: "#e07bc0",
    icone: "🌙",
    ordre: 7,
  },
];

export const exhibits: Exhibit[] = [
  // ——— Santé
  {
    id: "crispr",
    salle: "sante",
    annee: 2012,
    titre: { fr: "Les ciseaux génétiques CRISPR", ar: "مقصّ الجينات كريسبر" },
    resume: {
      fr: "Un outil pour couper et corriger l'ADN avec une précision inédite.",
      ar: "أداة لقصّ الحمض النووي وتصحيحه بدقة غير مسبوقة.",
    },
    histoire: {
      fr: "En étudiant comment des bactéries se défendent contre les virus, deux chercheuses ont transformé ce mécanisme en outil universel d'édition du génome. Prix Nobel de chimie 2020.",
      ar: "أثناء دراسة طريقة دفاع البكتيريا ضد الفيروسات، حوّلت باحثتان هذه الآلية إلى أداة عالمية لتعديل الجينوم. جائزة نوبل للكيمياء 2020.",
    },
    impact: {
      fr: "En 2046, la drépanocytose et des dizaines de maladies génétiques se soignent en une seule injection.",
      ar: "في 2046، يُعالج فقر الدم المنجلي وعشرات الأمراض الوراثية بحقنة واحدة.",
    },
    inventeurs: { fr: "Emmanuelle Charpentier & Jennifer Doudna", ar: "إيمانويل شاربنتييه وجينيفر داودنا" },
    type: "permanente",
    futur: false,
    tags: ["génétique", "nobel"],
  },
  {
    id: "arnm",
    salle: "sante",
    annee: 2020,
    titre: { fr: "Les vaccins à ARN messager", ar: "لقاحات الحمض النووي الريبي المرسال" },
    resume: {
      fr: "Des vaccins conçus en quelques jours face à une pandémie mondiale.",
      ar: "لقاحات صُمّمت في أيام قليلة لمواجهة جائحة عالمية.",
    },
    histoire: {
      fr: "Après des décennies de recherche longtemps ignorée, la technologie ARNm a permis de vacciner des milliards de personnes contre la COVID-19 en moins d'un an.",
      ar: "بعد عقود من البحث المُهمَل، سمحت تقنية الحمض النووي المرسال بتلقيح المليارات ضد كوفيد-19 في أقل من عام.",
    },
    impact: {
      fr: "Elle a ouvert la voie aux vaccins personnalisés contre le cancer, courants dès 2035.",
      ar: "فتحت الطريق أمام لقاحات مخصّصة ضد السرطان، أصبحت شائعة منذ 2035.",
    },
    inventeurs: { fr: "Katalin Karikó & Drew Weissman", ar: "كاتالين كاريكو ودرو وايسمان" },
    type: "permanente",
    futur: false,
    tags: ["vaccin", "pandémie", "nobel"],
  },
  {
    id: "organes-imprimes",
    salle: "sante",
    annee: 2034,
    titre: { fr: "Le premier rein imprimé en 3D", ar: "أول كلية مطبوعة بتقنية ثلاثية الأبعاد" },
    resume: {
      fr: "Un organe fabriqué à partir des cellules du patient, sans rejet.",
      ar: "عضو مصنوع من خلايا المريض نفسه، دون رفض.",
    },
    histoire: {
      fr: "Une équipe internationale réussit à bio-imprimer un rein fonctionnel et vascularisé. Les listes d'attente de greffe commencent enfin à fondre.",
      ar: "نجح فريق دولي في الطباعة الحيوية لكلية عاملة ذات أوعية دموية. بدأت قوائم انتظار زراعة الأعضاء تتقلّص أخيرًا.",
    },
    impact: {
      fr: "En 2046, plus personne ne meurt en attendant une greffe de rein.",
      ar: "في 2046، لم يعد أحد يموت وهو ينتظر زرع كلية.",
    },
    inventeurs: { fr: "Consortium BioPrint (imaginé)", ar: "اتحاد بيوبرينت (متخيَّل)" },
    type: "permanente",
    futur: true,
    tags: ["bio-impression", "greffe"],
  },

  // ——— Climat
  {
    id: "accord-paris",
    salle: "climat",
    annee: 2015,
    titre: { fr: "L'Accord de Paris", ar: "اتفاق باريس" },
    resume: {
      fr: "195 pays s'engagent à limiter le réchauffement bien en dessous de 2 °C.",
      ar: "195 دولة تلتزم بحصر الاحترار دون درجتين مئويتين.",
    },
    histoire: {
      fr: "Pour la première fois, presque tous les pays du monde adoptent un cadre commun de lutte contre le changement climatique, lors de la COP21.",
      ar: "لأول مرة، تتبنّى جميع دول العالم تقريبًا إطارًا مشتركًا لمكافحة تغيّر المناخ، خلال مؤتمر COP21.",
    },
    impact: {
      fr: "Point de départ des trajectoires de neutralité carbone atteintes par l'Europe en 2045.",
      ar: "نقطة انطلاق مسارات الحياد الكربوني التي بلغتها أوروبا عام 2045.",
    },
    inventeurs: { fr: "Les États membres de la CCNUCC", ar: "الدول الأعضاء في اتفاقية الأمم المتحدة الإطارية" },
    type: "permanente",
    futur: false,
    tags: ["diplomatie", "climat"],
  },
  {
    id: "couche-ozone",
    salle: "climat",
    annee: 2023,
    titre: { fr: "La couche d'ozone se répare", ar: "طبقة الأوزون تتعافى" },
    resume: {
      fr: "La preuve qu'une action mondiale coordonnée peut sauver l'atmosphère.",
      ar: "الدليل على أن العمل العالمي المنسَّق يمكنه إنقاذ الغلاف الجوي.",
    },
    histoire: {
      fr: "Un rapport de l'ONU confirme que la couche d'ozone est en voie de rétablissement grâce à l'interdiction des CFC décidée par le Protocole de Montréal.",
      ar: "يؤكّد تقرير أممي أن طبقة الأوزون في طريقها إلى التعافي بفضل حظر مركّبات الكلوروفلوروكربون بموجب بروتوكول مونتريال.",
    },
    impact: {
      fr: "En 2046, le trou au-dessus de l'Antarctique a presque disparu.",
      ar: "في 2046، كاد ثقب الأوزون فوق القارة القطبية الجنوبية يختفي.",
    },
    inventeurs: { fr: "Scientifiques de l'atmosphère & ONU", ar: "علماء الغلاف الجوي والأمم المتحدة" },
    type: "ephemere",
    futur: false,
    tags: ["atmosphère"],
  },
  {
    id: "recifs",
    salle: "climat",
    annee: 2031,
    titre: { fr: "Les récifs coralliens résilients", ar: "الشعاب المرجانية المقاوِمة" },
    resume: {
      fr: "Des coraux sélectionnés pour résister aux vagues de chaleur marines.",
      ar: "شعاب مرجانية منتقاة لتقاوم موجات الحرّ البحرية.",
    },
    histoire: {
      fr: "Des collectifs de plongeurs et de biologistes replantent des millions de fragments de coraux tolérants à la chaleur, de la Mer Rouge au Pacifique.",
      ar: "تعيد مجموعات من الغوّاصين وعلماء الأحياء زرع ملايين القطع من المرجان المقاوم للحرارة، من البحر الأحمر إلى المحيط الهادئ.",
    },
    impact: {
      fr: "La moitié des récifs menacés en 2026 sont redevenus vivants en 2046.",
      ar: "نصف الشعاب المهدّدة عام 2026 عادت إلى الحياة في 2046.",
    },
    inventeurs: { fr: "Collectif Reef Gardeners (imaginé)", ar: "مجموعة حرّاس الشعاب (متخيَّلة)" },
    type: "ephemere",
    futur: true,
    tags: ["océan", "biodiversité"],
  },

  // ——— Espace
  {
    id: "ondes-gravitationnelles",
    salle: "espace",
    annee: 2015,
    titre: { fr: "Les ondes gravitationnelles", ar: "موجات الجاذبية" },
    resume: {
      fr: "On « entend » pour la première fois la collision de deux trous noirs.",
      ar: "لأول مرة « نسمع » تصادم ثقبين أسودين.",
    },
    histoire: {
      fr: "Cent ans après la prédiction d'Einstein, les détecteurs LIGO captent une vibration de l'espace-temps venue d'il y a 1,3 milliard d'années.",
      ar: "بعد مئة عام من تنبّؤ أينشتاين، التقطت كواشف LIGO اهتزازًا في الزمكان مصدره قبل 1.3 مليار سنة.",
    },
    impact: {
      fr: "Une nouvelle astronomie est née : on observe l'Univers avec des « oreilles ».",
      ar: "وُلد علم فلك جديد: صرنا نرصد الكون « بالأذنين ».",
    },
    inventeurs: { fr: "Collaborations LIGO & Virgo", ar: "تعاون LIGO وVirgo" },
    type: "permanente",
    futur: false,
    tags: ["physique", "nobel"],
  },
  {
    id: "trou-noir",
    salle: "espace",
    annee: 2019,
    titre: { fr: "La première image d'un trou noir", ar: "أول صورة لثقب أسود" },
    resume: {
      fr: "Un anneau de lumière autour de l'ombre de M87*.",
      ar: "حلقة من الضوء حول ظلّ الثقب الأسود M87*.",
    },
    histoire: {
      fr: "En reliant des radiotélescopes de toute la planète, l'Event Horizon Telescope a créé un « télescope grand comme la Terre ».",
      ar: "بربط تلسكوبات راديوية من جميع أنحاء الكوكب، أنشأ تلسكوب أفق الحدث « تلسكوبًا بحجم الأرض ».",
    },
    impact: {
      fr: "L'image est devenue une icône, affichée dans toutes les écoles du monde.",
      ar: "أصبحت الصورة أيقونة معلّقة في كل مدارس العالم.",
    },
    inventeurs: { fr: "Event Horizon Telescope (300+ chercheurs)", ar: "تلسكوب أفق الحدث (أكثر من 300 باحث)" },
    type: "permanente",
    futur: false,
    tags: ["astronomie"],
  },
  {
    id: "jwst",
    salle: "espace",
    annee: 2021,
    titre: { fr: "Le télescope James Webb", ar: "تلسكوب جيمس ويب" },
    resume: {
      fr: "Un œil infrarouge qui voit les premières galaxies de l'Univers.",
      ar: "عين تعمل بالأشعة تحت الحمراء ترى أولى مجرّات الكون.",
    },
    histoire: {
      fr: "Lancé le jour de Noël 2021, le plus grand télescope spatial jamais construit s'est déplié en 344 étapes sans une seule erreur.",
      ar: "أُطلق يوم عيد الميلاد 2021، وانفتح أكبر تلسكوب فضائي بُني على الإطلاق في 344 خطوة دون أي خطأ.",
    },
    impact: {
      fr: "Il a détecté en 2033 les premiers indices d'une atmosphère habitable autour d'une exoplanète.",
      ar: "رصد عام 2033 أولى علامات غلاف جوي صالح للحياة حول كوكب خارجي.",
    },
    inventeurs: { fr: "NASA, ESA & ASC", ar: "ناسا ووكالة الفضاء الأوروبية والكندية" },
    type: "permanente",
    futur: false,
    tags: ["télescope"],
  },
  {
    id: "base-lunaire",
    salle: "espace",
    annee: 2041,
    titre: { fr: "La base lunaire internationale", ar: "القاعدة القمرية الدولية" },
    resume: {
      fr: "Douze nations vivent et travaillent ensemble au pôle Sud de la Lune.",
      ar: "اثنتا عشرة دولة تعيش وتعمل معًا في القطب الجنوبي للقمر.",
    },
    histoire: {
      fr: "Construite avec du régolithe imprimé en 3D et alimentée par la glace des cratères, la base accueille des scientifiques de tous les continents.",
      ar: "بُنيت بتربة قمرية مطبوعة ثلاثيًا وتُغذّى بجليد الفوهات، وتستقبل علماء من كل القارات.",
    },
    impact: {
      fr: "Elle sert de laboratoire pour l'adaptation humaine en conditions extrêmes.",
      ar: "تُستخدم مختبرًا لتكيّف الإنسان في الظروف القصوى.",
    },
    inventeurs: { fr: "Programme Artemis & partenaires (imaginé)", ar: "برنامج أرتميس وشركاؤه (متخيَّل)" },
    type: "permanente",
    futur: true,
    tags: ["lune", "exploration"],
  },

  // ——— IA
  {
    id: "alphafold",
    salle: "ia",
    annee: 2020,
    titre: { fr: "AlphaFold replie les protéines", ar: "ألفافولد يطوي البروتينات" },
    resume: {
      fr: "Une IA résout un problème biologique vieux de 50 ans.",
      ar: "ذكاء اصطناعي يحلّ مشكلة بيولوجية عمرها 50 عامًا.",
    },
    histoire: {
      fr: "En prédisant la forme 3D des protéines, AlphaFold a mis à disposition de tous la structure de plus de 200 millions de protéines. Prix Nobel de chimie 2024.",
      ar: "بتنبّؤه بالشكل ثلاثي الأبعاد للبروتينات، أتاح ألفافولد للجميع بنية أكثر من 200 مليون بروتين. جائزة نوبل للكيمياء 2024.",
    },
    impact: {
      fr: "La conception de nouveaux médicaments passe de dix ans à quelques mois.",
      ar: "تقلّص تصميم الأدوية الجديدة من عشر سنوات إلى بضعة أشهر.",
    },
    inventeurs: { fr: "Demis Hassabis, John Jumper & équipe", ar: "ديميس هاسابيس وجون جمبر وفريقهما" },
    type: "permanente",
    futur: false,
    tags: ["biologie", "nobel"],
  },
  {
    id: "smartphone",
    salle: "ia",
    annee: 2007,
    titre: { fr: "Le smartphone tactile", ar: "الهاتف الذكي باللمس" },
    resume: {
      fr: "Internet, appareil photo et GPS dans la poche de milliards d'humains.",
      ar: "الإنترنت والكاميرا ونظام تحديد المواقع في جيب المليارات.",
    },
    histoire: {
      fr: "L'arrivée des smartphones à écran tactile a démocratisé l'accès au numérique, jusque dans les villages les plus isolés.",
      ar: "أدّى ظهور الهواتف الذكية ذات الشاشات اللمسية إلى تعميم الوصول إلى الرقمنة، حتى في أكثر القرى عزلة.",
    },
    impact: {
      fr: "Le premier outil d'inclusion financière et éducative de l'histoire.",
      ar: "أول أداة للإدماج المالي والتعليمي في التاريخ.",
    },
    inventeurs: { fr: "Industrie du numérique", ar: "صناعة التكنولوجيا الرقمية" },
    type: "ephemere",
    futur: false,
    tags: ["mobile"],
  },
  {
    id: "ia-frugale",
    salle: "ia",
    annee: 2032,
    titre: { fr: "L'IA frugale hors-ligne", ar: "الذكاء الاصطناعي المقتصد دون إنترنت" },
    resume: {
      fr: "Un assistant multilingue qui tourne sur un téléphone à 30 €, sans réseau.",
      ar: "مساعد متعدّد اللغات يعمل على هاتف بـ30 يورو، دون شبكة.",
    },
    histoire: {
      fr: "Des chercheurs africains et européens compressent des modèles de langue jusqu'à les faire tenir sur des appareils modestes, alimentés par un petit panneau solaire.",
      ar: "يضغط باحثون أفارقة وأوروبيون نماذج اللغة حتى تتّسع لأجهزة متواضعة، تعمل بلوح شمسي صغير.",
    },
    impact: {
      fr: "En 2046, un enfant sur deux apprend à lire avec un tuteur IA dans sa langue maternelle.",
      ar: "في 2046، طفل من كل اثنين يتعلّم القراءة مع معلّم ذكي بلغته الأم.",
    },
    inventeurs: { fr: "Réseau Open Frugal AI (imaginé)", ar: "شبكة الذكاء المقتصد المفتوح (متخيَّلة)" },
    type: "permanente",
    futur: true,
    tags: ["inclusion", "éducation"],
  },

  // ——— Énergie
  {
    id: "solaire-pas-cher",
    salle: "energie",
    annee: 2016,
    titre: { fr: "Le solaire devient l'énergie la moins chère", ar: "الطاقة الشمسية تصبح الأرخص" },
    resume: {
      fr: "Le prix des panneaux photovoltaïques a chuté de 90 % en une décennie.",
      ar: "انخفض سعر الألواح الكهروضوئية بنسبة 90٪ في عقد واحد.",
    },
    histoire: {
      fr: "Production de masse et innovations successives ont fait du solaire la source d'électricité la plus abordable de l'histoire dans de nombreux pays.",
      ar: "جعل الإنتاج الضخم والابتكارات المتتالية الطاقة الشمسية أرخص مصدر للكهرباء في التاريخ في العديد من البلدان.",
    },
    impact: {
      fr: "En 2046, le Sahara et le Sahel exportent de l'électricité verte.",
      ar: "في 2046، تصدّر الصحراء الكبرى والساحل كهرباء خضراء.",
    },
    inventeurs: { fr: "Ingénieurs et industriels du monde entier", ar: "مهندسون وصناعيون من أنحاء العالم" },
    type: "permanente",
    futur: false,
    tags: ["solaire"],
  },
  {
    id: "fusion",
    salle: "energie",
    annee: 2022,
    titre: { fr: "Le gain net de la fusion", ar: "الربح الصافي للاندماج النووي" },
    resume: {
      fr: "Une réaction de fusion produit plus d'énergie qu'elle n'en reçoit.",
      ar: "تفاعل اندماج ينتج طاقة أكثر مما يتلقّى.",
    },
    histoire: {
      fr: "Au laboratoire national Lawrence Livermore, 192 lasers compriment une capsule d'hydrogène : pour la première fois, le bilan énergétique est positif.",
      ar: "في مختبر لورنس ليفرمور الوطني، يضغط 192 ليزرًا كبسولة هيدروجين: لأول مرة تكون الحصيلة الطاقية إيجابية.",
    },
    impact: {
      fr: "La première centrale à fusion pilote est raccordée au réseau en 2044.",
      ar: "رُبطت أول محطة اندماج تجريبية بالشبكة عام 2044.",
    },
    inventeurs: { fr: "National Ignition Facility", ar: "منشأة الإشعال الوطنية" },
    type: "ephemere",
    futur: false,
    tags: ["fusion"],
  },
  {
    id: "batterie-sel",
    salle: "energie",
    annee: 2036,
    titre: { fr: "La batterie au sel de mer", ar: "بطارية ملح البحر" },
    resume: {
      fr: "Stocker l'énergie sans lithium ni cobalt, avec du simple sel.",
      ar: "تخزين الطاقة دون ليثيوم ولا كوبالت، بملح بسيط.",
    },
    histoire: {
      fr: "Des batteries sodium bon marché et recyclables stockent l'énergie solaire du jour pour éclairer les villes la nuit.",
      ar: "بطاريات صوديوم رخيصة وقابلة لإعادة التدوير تخزّن طاقة الشمس نهارًا لإنارة المدن ليلًا.",
    },
    impact: {
      fr: "Fin de la dépendance aux métaux rares pour la transition énergétique.",
      ar: "نهاية الاعتماد على المعادن النادرة في التحوّل الطاقي.",
    },
    inventeurs: { fr: "Laboratoires publics méditerranéens (imaginé)", ar: "مختبرات عمومية متوسطية (متخيَّلة)" },
    type: "permanente",
    futur: true,
    tags: ["stockage"],
  },

  // ——— Société
  {
    id: "open-source",
    salle: "societe",
    annee: 2008,
    titre: { fr: "Le savoir libre et l'open source", ar: "المعرفة الحرّة والمصادر المفتوحة" },
    resume: {
      fr: "Encyclopédies, logiciels et cours partagés gratuitement par des millions de bénévoles.",
      ar: "موسوعات وبرمجيات ودروس يتقاسمها ملايين المتطوّعين مجانًا.",
    },
    histoire: {
      fr: "Wikipédia, Linux, Android, les MOOC : des collectifs passionnés prouvent qu'on peut construire ensemble des biens communs numériques.",
      ar: "ويكيبيديا ولينكس وأندرويد والدروس المفتوحة: مجموعات شغوفة تُثبت أنه يمكن بناء خيرات رقمية مشتركة معًا.",
    },
    impact: {
      fr: "Le modèle collaboratif s'étend en 2046 à la médecine et à l'agriculture.",
      ar: "امتدّ النموذج التشاركي عام 2046 إلى الطب والزراعة.",
    },
    inventeurs: { fr: "Communautés du libre", ar: "مجتمعات البرمجيات الحرّة" },
    type: "permanente",
    futur: false,
    tags: ["communs", "collectif"],
  },
  {
    id: "accessibilite",
    salle: "societe",
    annee: 2025,
    titre: { fr: "L'accessibilité numérique obligatoire", ar: "إلزامية النفاذ الرقمي" },
    resume: {
      fr: "Les services numériques doivent être utilisables par toutes et tous.",
      ar: "يجب أن تكون الخدمات الرقمية قابلة للاستخدام من قبل الجميع.",
    },
    histoire: {
      fr: "L'Acte européen sur l'accessibilité entre en vigueur : sites, applications et terminaux doivent tenir compte des personnes en situation de handicap.",
      ar: "يدخل القانون الأوروبي للنفاذ حيّز التنفيذ: على المواقع والتطبيقات والأجهزة أن تراعي الأشخاص ذوي الإعاقة.",
    },
    impact: {
      fr: "En 2046, « accessible » n'est plus une option mais une évidence.",
      ar: "في 2046، لم يعد « النفاذ » خيارًا بل أمرًا بديهيًا.",
    },
    inventeurs: { fr: "Associations et législateurs européens", ar: "جمعيات ومشرّعون أوروبيون" },
    type: "ephemere",
    futur: false,
    tags: ["inclusion", "handicap"],
  },
  {
    id: "semaine-4-jours",
    salle: "societe",
    annee: 2038,
    titre: { fr: "Le temps libéré", ar: "الوقت المحرَّر" },
    resume: {
      fr: "La semaine de quatre jours devient la norme dans une majorité de pays.",
      ar: "أسبوع العمل ذو الأيام الأربعة يصبح القاعدة في معظم البلدان.",
    },
    histoire: {
      fr: "Gains d'automatisation partagés, expérimentations réussies : le temps gagné est consacré à l'éducation, au bénévolat et à la famille.",
      ar: "مكاسب الأتمتة تُقتسم والتجارب تنجح: يُخصَّص الوقت المكتسب للتعليم والتطوّع والعائلة.",
    },
    impact: {
      fr: "Explosion des associations et des « universités du temps libre ».",
      ar: "ازدهار الجمعيات و« جامعات الوقت الحر ».",
    },
    inventeurs: { fr: "Syndicats, entreprises pionnières (imaginé)", ar: "نقابات وشركات رائدة (متخيَّل)" },
    type: "ephemere",
    futur: true,
    tags: ["travail"],
  },

  // ——— Tunisie
  {
    id: "quartet-nobel",
    salle: "tunisie",
    annee: 2015,
    titre: { fr: "Le Quartet du dialogue national, Prix Nobel de la paix", ar: "رباعي الحوار الوطني، جائزة نوبل للسلام" },
    resume: {
      fr: "Quatre organisations de la société civile tunisienne récompensées pour avoir préservé la paix.",
      ar: "أربع منظمات من المجتمع المدني التونسي تُكرَّم لحفاظها على السلم.",
    },
    histoire: {
      fr: "UGTT, UTICA, Ligue des droits de l'Homme et Ordre des avocats ont mené un dialogue qui a permis une transition pacifique et l'adoption de la Constitution de 2014.",
      ar: "قاد الاتحاد العام التونسي للشغل واتحاد الصناعة والتجارة والرابطة التونسية لحقوق الإنسان وهيئة المحامين حوارًا أتاح انتقالًا سلميًا واعتماد دستور 2014.",
    },
    impact: {
      fr: "Un modèle de médiation étudié dans les écoles de la paix du monde entier.",
      ar: "نموذج للوساطة يُدرَّس في مدارس السلام حول العالم.",
    },
    inventeurs: { fr: "UGTT, UTICA, LTDH, Ordre national des avocats", ar: "الاتحاد العام التونسي للشغل، اتحاد الصناعة والتجارة، الرابطة، هيئة المحامين" },
    type: "permanente",
    futur: false,
    tags: ["paix", "nobel", "société civile"],
  },
  {
    id: "challenge-one",
    salle: "tunisie",
    annee: 2021,
    titre: { fr: "Challenge One, premier satellite tunisien", ar: "تحدّي 1، أول قمر صناعي تونسي" },
    resume: {
      fr: "Un satellite 100 % conçu et fabriqué en Tunisie.",
      ar: "قمر صناعي صُمّم وصُنع في تونس بالكامل.",
    },
    histoire: {
      fr: "Développé par des ingénieurs tunisiens du groupe Telnet, Challenge One est lancé en mars 2021 pour tester l'Internet des objets depuis l'espace.",
      ar: "طوّره مهندسون تونسيون من مجموعة تلنات، وأُطلق في مارس 2021 لاختبار إنترنت الأشياء من الفضاء.",
    },
    impact: {
      fr: "Le début d'une filière spatiale qui forme aujourd'hui des milliers d'ingénieurs.",
      ar: "بداية قطاع فضائي يكوّن اليوم آلاف المهندسين.",
    },
    inventeurs: { fr: "Ingénieurs de Telnet Holding", ar: "مهندسو مجموعة تلنات" },
    type: "permanente",
    futur: false,
    tags: ["espace", "ingénierie"],
  },
  {
    id: "oasis-tozeur",
    salle: "tunisie",
    annee: 2033,
    titre: { fr: "Les oasis intelligentes du Djérid", ar: "الواحات الذكية بالجريد" },
    resume: {
      fr: "Capteurs et goutte-à-goutte solaire divisent par trois l'eau utilisée à Tozeur.",
      ar: "أجهزة استشعار وريّ قطرة بقطرة بالطاقة الشمسية تقلّص المياه المستعملة في توزر إلى الثلث.",
    },
    histoire: {
      fr: "Des agriculteurs et des start-up tunisiennes associent savoir ancestral des oasis et capteurs connectés pour sauver les palmeraies de la sécheresse.",
      ar: "يجمع فلاحون وشركات ناشئة تونسية بين المعرفة الموروثة للواحات وأجهزة الاستشعار المتصلة لإنقاذ واحات النخيل من الجفاف.",
    },
    impact: {
      fr: "Le modèle est exporté dans 40 pays arides en 2046.",
      ar: "صُدّر النموذج إلى 40 بلدًا جافًا في 2046.",
    },
    inventeurs: { fr: "Coopératives du Djérid (imaginé)", ar: "تعاضديات الجريد (متخيَّل)" },
    type: "permanente",
    futur: true,
    tags: ["eau", "agriculture"],
  },
  {
    id: "dessalement-carthage",
    salle: "tunisie",
    annee: 2039,
    titre: { fr: "L'usine solaire de dessalement de Carthage", ar: "محطة تحلية المياه الشمسية بقرطاج" },
    resume: {
      fr: "De l'eau douce pour un million d'habitants, produite par le soleil.",
      ar: "مياه عذبة لمليون ساكن، تُنتجها الشمس.",
    },
    histoire: {
      fr: "Sur la côte, des membranes à faible énergie alimentées par le solaire transforment l'eau de mer en eau potable, sans rejet de saumure toxique.",
      ar: "على الساحل، تحوّل أغشية منخفضة الطاقة تعمل بالشمس مياه البحر إلى مياه شرب، دون تصريف أجاج سام.",
    },
    impact: {
      fr: "Le Grand Tunis ne connaît plus de coupures d'eau l'été.",
      ar: "لم يعد تونس الكبرى يعرف انقطاع الماء صيفًا.",
    },
    inventeurs: { fr: "Ingénieures de l'ENIT & partenaires (imaginé)", ar: "مهندسات المدرسة الوطنية للمهندسين بتونس وشركاؤهن (متخيَّل)" },
    type: "permanente",
    futur: true,
    tags: ["eau", "solaire"],
  },
  {
    id: "tunisat-2045",
    salle: "tunisie",
    annee: 2045,
    titre: { fr: "Elissa, la constellation maghrébine", ar: "عليسة، الكوكبة المغاربية" },
    resume: {
      fr: "Douze nano-satellites surveillent les côtes et les cultures du Maghreb.",
      ar: "اثنا عشر قمرًا صناعيًا صغيرًا ترصد سواحل ومزارع المغرب العربي.",
    },
    histoire: {
      fr: "Baptisée en hommage à la reine fondatrice de Carthage, la constellation Elissa est née de l'héritage de Challenge One et d'étudiants de toute la région.",
      ar: "سُمّيت تكريمًا للملكة مؤسِّسة قرطاج، ووُلدت كوكبة عليسة من إرث « تحدّي 1 » وطلبة من كامل المنطقة.",
    },
    impact: {
      fr: "Alertes sécheresse et incendies en temps réel pour 100 millions de personnes.",
      ar: "تنبيهات آنية للجفاف والحرائق لـ100 مليون شخص.",
    },
    inventeurs: { fr: "Universités du Maghreb (imaginé)", ar: "جامعات المغرب العربي (متخيَّل)" },
    type: "ephemere",
    futur: true,
    tags: ["espace", "environnement"],
  },

  // ——— Nouvelles expositions 2006–2046
  {
    id: "vaccin-hpv",
    salle: "sante",
    annee: 2006,
    titre: { fr: "Le vaccin contre le papillomavirus", ar: "اللقاح ضد فيروس الورم الحليمي" },
    resume: {
      fr: "Le premier vaccin conçu pour prévenir un cancer : celui du col de l'utérus.",
      ar: "أول لقاح صُمّم للوقاية من سرطان: سرطان عنق الرحم.",
    },
    histoire: {
      fr: "Issu de travaux menés en Australie et aux États-Unis, le vaccin contre le HPV est autorisé en 2006. Pour la première fois, on vaccine contre un virus responsable d'un cancer.",
      ar: "نتج لقاح فيروس الورم الحليمي عن أبحاث في أستراليا والولايات المتحدة، وأُجيز عام 2006. لأول مرة نُلقّح ضد فيروس مسبّب للسرطان.",
    },
    impact: {
      fr: "En 2046, le cancer du col de l'utérus est devenu une maladie rare dans la plupart des pays.",
      ar: "في 2046، أصبح سرطان عنق الرحم مرضًا نادرًا في معظم البلدان.",
    },
    inventeurs: { fr: "Ian Frazer, Jian Zhou & équipes de recherche", ar: "إيان فريزر وجيان تشو وفرق البحث" },
    type: "permanente",
    futur: false,
    tags: ["vaccin", "cancer"],
  },
  {
    id: "phages",
    salle: "sante",
    annee: 2028,
    titre: { fr: "Les phages contre les superbactéries", ar: "العاثيات ضد البكتيريا الخارقة" },
    resume: {
      fr: "Des virus « gentils » qui détruisent les bactéries résistantes aux antibiotiques.",
      ar: "فيروسات « صديقة » تقضي على البكتيريا المقاوِمة للمضادات الحيوية.",
    },
    histoire: {
      fr: "Face à l'antibiorésistance, des hôpitaux créent des banques de bactériophages capables de cibler chaque infection. Un traitement oublié depuis un siècle revient au premier plan.",
      ar: "أمام مقاومة المضادات الحيوية، تنشئ المستشفيات بنوكًا للعاثيات قادرة على استهداف كل عدوى. علاج منسيّ منذ قرن يعود إلى الواجهة.",
    },
    impact: {
      fr: "Les infections résistantes ne sont plus une cause majeure de décès en 2046.",
      ar: "لم تعد العدوى المقاوِمة سببًا رئيسيًا للوفاة في 2046.",
    },
    inventeurs: { fr: "Réseau hospitalier PhageBank (imaginé)", ar: "شبكة مستشفيات بنك العاثيات (متخيَّلة)" },
    type: "ephemere",
    futur: true,
    tags: ["antibiotiques", "microbiologie"],
  },
  {
    id: "fin-paludisme",
    salle: "sante",
    annee: 2043,
    titre: { fr: "La fin du paludisme", ar: "نهاية الملاريا" },
    resume: {
      fr: "La maladie qui tuait un enfant chaque minute est officiellement éradiquée.",
      ar: "المرض الذي كان يقتل طفلًا كل دقيقة يُعلَن القضاء عليه رسميًا.",
    },
    histoire: {
      fr: "Vaccins de nouvelle génération, moustiquaires intelligentes et suivi par satellite : des équipes africaines coordonnent la dernière campagne d'éradication.",
      ar: "لقاحات من جيل جديد وناموسيات ذكية ومتابعة بالأقمار الصناعية: فرق إفريقية تنسّق آخر حملة للقضاء على المرض.",
    },
    impact: {
      fr: "Des millions de vies sauvées, et des économies libérées en Afrique subsaharienne.",
      ar: "ملايين الأرواح أُنقذت، واقتصادات تحرّرت في إفريقيا جنوب الصحراء.",
    },
    inventeurs: { fr: "Alliance panafricaine contre le paludisme (imaginé)", ar: "التحالف الإفريقي ضد الملاريا (متخيَّل)" },
    type: "permanente",
    futur: true,
    tags: ["santé mondiale", "afrique"],
  },
  {
    id: "loi-restauration-nature",
    salle: "climat",
    annee: 2024,
    titre: { fr: "La loi européenne de restauration de la nature", ar: "القانون الأوروبي لاستعادة الطبيعة" },
    resume: {
      fr: "Restaurer au moins 20 % des terres et des mers dégradées de l'Union d'ici 2030.",
      ar: "استعادة 20٪ على الأقل من الأراضي والبحار المتدهورة في الاتحاد بحلول 2030.",
    },
    histoire: {
      fr: "Après des mois de débats, l'Union européenne adopte une loi qui ne se contente plus de protéger la nature : elle oblige à la réparer, des tourbières aux rivières.",
      ar: "بعد أشهر من النقاش، يعتمد الاتحاد الأوروبي قانونًا لا يكتفي بحماية الطبيعة: بل يُلزم بإصلاحها، من المستنقعات إلى الأنهار.",
    },
    impact: {
      fr: "En 2046, 25 000 km de rivières européennes coulent de nouveau librement.",
      ar: "في 2046، تجري 25 ألف كيلومتر من الأنهار الأوروبية بحرية من جديد.",
    },
    inventeurs: { fr: "Parlement européen & associations", ar: "البرلمان الأوروبي والجمعيات" },
    type: "ephemere",
    futur: false,
    tags: ["biodiversité", "loi"],
  },
  {
    id: "algues-co2",
    salle: "climat",
    annee: 2029,
    titre: { fr: "Les fermes d'algues capteuses de CO₂", ar: "مزارع الطحالب الماصّة لثاني أكسيد الكربون" },
    resume: {
      fr: "Des forêts marines cultivées qui absorbent le carbone et nourrissent la mer.",
      ar: "غابات بحرية مزروعة تمتصّ الكربون وتغذّي البحر.",
    },
    histoire: {
      fr: "Le long des côtes, des coopératives de pêcheurs reconverties cultivent des algues géantes. Une partie stocke le carbone au fond des océans, l'autre devient engrais et bioplastique.",
      ar: "على طول السواحل، تزرع تعاضديات صيّادين أعادوا توجيه نشاطهم طحالب عملاقة. جزء منها يخزّن الكربون في أعماق المحيطات، والآخر يصبح سمادًا وبلاستيكًا حيويًا.",
    },
    impact: {
      fr: "Elles retirent chaque année de l'atmosphère l'équivalent des émissions d'un pays comme la France en 2026.",
      ar: "تسحب سنويًا من الغلاف الجوي ما يعادل انبعاثات بلد مثل فرنسا في 2026.",
    },
    inventeurs: { fr: "Coopératives Blue Carbon (imaginé)", ar: "تعاضديات الكربون الأزرق (متخيَّلة)" },
    type: "permanente",
    futur: true,
    tags: ["océan", "carbone"],
  },
  {
    id: "philae",
    salle: "espace",
    annee: 2014,
    titre: { fr: "Philae se pose sur une comète", ar: "فيلة يهبط على مذنّب" },
    resume: {
      fr: "Pour la première fois, un robot se pose sur le noyau d'une comète.",
      ar: "لأول مرة، يهبط روبوت على نواة مذنّب.",
    },
    histoire: {
      fr: "Après dix ans de voyage à bord de la sonde Rosetta, le petit atterrisseur Philae rebondit puis s'immobilise sur la comète 67P, à 500 millions de km de la Terre.",
      ar: "بعد عشر سنوات من السفر على متن مسبار روزيتا، ارتدّ مسبار الهبوط الصغير فيلة ثم استقرّ على المذنّب 67P، على بعد 500 مليون كيلومتر من الأرض.",
    },
    impact: {
      fr: "Ses mesures ont aidé à comprendre l'origine de l'eau et des molécules de la vie.",
      ar: "ساعدت قياساته على فهم أصل الماء وجزيئات الحياة.",
    },
    inventeurs: { fr: "Agence spatiale européenne (ESA)", ar: "وكالة الفضاء الأوروبية" },
    type: "permanente",
    futur: false,
    tags: ["comète", "robotique"],
  },
  {
    id: "vol-mars",
    salle: "espace",
    annee: 2037,
    titre: { fr: "Le premier équipage autour de Mars", ar: "أول طاقم يدور حول المريخ" },
    resume: {
      fr: "Quatre astronautes survolent Mars et reviennent sur Terre après 600 jours.",
      ar: "أربعة روّاد فضاء يحلّقون حول المريخ ويعودون إلى الأرض بعد 600 يوم.",
    },
    histoire: {
      fr: "Une mission internationale prouve qu'un équipage peut vivre près de deux ans dans l'espace lointain, protégé des radiations et en totale autonomie.",
      ar: "تُثبت مهمة دولية أن طاقمًا يمكنه العيش قرابة عامين في الفضاء البعيد، محميًا من الإشعاع وفي استقلالية تامة.",
    },
    impact: {
      fr: "Elle prépare le premier pas humain sur Mars, attendu pour 2048.",
      ar: "تمهّد لأول خطوة بشرية على المريخ، المنتظرة في 2048.",
    },
    inventeurs: { fr: "Mission internationale Ares (imaginé)", ar: "المهمة الدولية آريس (متخيَّلة)" },
    type: "ephemere",
    futur: true,
    tags: ["mars", "exploration"],
  },
  {
    id: "alphago",
    salle: "ia",
    annee: 2016,
    titre: { fr: "AlphaGo et le « coup 37 »", ar: "ألفاغو و« النقلة 37 »" },
    resume: {
      fr: "Une IA bat l'un des meilleurs joueurs de go du monde avec un coup inédit.",
      ar: "ذكاء اصطناعي يهزم أحد أفضل لاعبي « غو » في العالم بنقلة غير مسبوقة.",
    },
    histoire: {
      fr: "À Séoul, AlphaGo l'emporte 4 à 1 face à Lee Sedol. Son 37ᵉ coup de la deuxième partie, jugé absurde par les experts, se révèle génial : la machine a inventé une stratégie.",
      ar: "في سيول، فاز ألفاغو 4 مقابل 1 على لي سيدول. نقلته السابعة والثلاثون في المباراة الثانية، التي رآها الخبراء عبثية، تبيّن أنها عبقرية: لقد ابتكرت الآلة استراتيجية.",
    },
    impact: {
      fr: "Le symbole d'une IA qui ne copie plus seulement l'humain, mais l'aide à découvrir.",
      ar: "رمز لذكاء اصطناعي لم يعد يقلّد الإنسان فقط، بل يساعده على الاكتشاف.",
    },
    inventeurs: { fr: "Équipe DeepMind", ar: "فريق ديب مايند" },
    type: "ephemere",
    futur: false,
    tags: ["jeu", "apprentissage"],
  },
  {
    id: "ia-conversationnelle",
    salle: "ia",
    annee: 2022,
    titre: { fr: "L'IA conversationnelle pour tous", ar: "الذكاء الاصطناعي المحاوِر للجميع" },
    resume: {
      fr: "Des assistants capables de dialoguer, d'expliquer et d'écrire dans des dizaines de langues.",
      ar: "مساعدون قادرون على الحوار والشرح والكتابة بعشرات اللغات.",
    },
    histoire: {
      fr: "Fin 2022, les grands modèles de langage deviennent accessibles au grand public. En quelques mois, des centaines de millions de personnes les utilisent pour apprendre, travailler et créer.",
      ar: "في نهاية 2022، أصبحت النماذج اللغوية الكبيرة في متناول العموم. وفي أشهر قليلة، استعملها مئات الملايين للتعلّم والعمل والإبداع.",
    },
    impact: {
      fr: "Le point de départ des tuteurs personnels et des IA frugales de la décennie 2030.",
      ar: "نقطة انطلاق المعلّمين الشخصيين والذكاء المقتصد في عقد 2030.",
    },
    inventeurs: { fr: "Laboratoires de recherche en IA", ar: "مختبرات أبحاث الذكاء الاصطناعي" },
    type: "permanente",
    futur: false,
    tags: ["langage", "éducation"],
  },
  {
    id: "renouvelables-charbon",
    salle: "energie",
    annee: 2025,
    titre: { fr: "Les renouvelables dépassent le charbon", ar: "الطاقات المتجدّدة تتجاوز الفحم" },
    resume: {
      fr: "Pour la première fois, le monde produit plus d'électricité renouvelable qu'au charbon.",
      ar: "لأول مرة، ينتج العالم كهرباء متجدّدة أكثر من الكهرباء المنتَجة بالفحم.",
    },
    histoire: {
      fr: "Portées par l'essor du solaire et de l'éolien, les énergies renouvelables passent devant le charbon dans la production mondiale d'électricité au premier semestre 2025.",
      ar: "بفضل ازدهار الطاقة الشمسية والريحية، تجاوزت الطاقات المتجدّدة الفحم في الإنتاج العالمي للكهرباء خلال النصف الأول من 2025.",
    },
    impact: {
      fr: "Un basculement historique : la dernière centrale à charbon d'Europe ferme en 2033.",
      ar: "تحوّل تاريخي: أُغلقت آخر محطة فحم في أوروبا عام 2033.",
    },
    inventeurs: { fr: "Ingénieurs, installateurs et citoyens du monde entier", ar: "مهندسون وفنّيون ومواطنون من أنحاء العالم" },
    type: "ephemere",
    futur: false,
    tags: ["transition", "électricité"],
  },
  {
    id: "centrale-fusion",
    salle: "energie",
    annee: 2044,
    titre: { fr: "La première centrale à fusion sur le réseau", ar: "أول محطة اندماج نووي على الشبكة" },
    resume: {
      fr: "L'énergie des étoiles alimente pour la première fois des foyers.",
      ar: "طاقة النجوم تُغذّي المنازل لأول مرة.",
    },
    histoire: {
      fr: "Vingt-deux ans après le premier gain net en laboratoire, une centrale pilote fournit une électricité continue, sans déchets à vie longue ni émission de CO₂.",
      ar: "بعد اثنين وعشرين عامًا من أول ربح صافٍ في المختبر، تزوّد محطة تجريبية الشبكة بكهرباء متواصلة، دون نفايات طويلة العمر ولا انبعاثات.",
    },
    impact: {
      fr: "Le début d'une énergie abondante pour dessaler l'eau et décarboner l'industrie.",
      ar: "بداية طاقة وفيرة لتحلية المياه وإزالة الكربون من الصناعة.",
    },
    inventeurs: { fr: "Consortium international Helios (imaginé)", ar: "الاتحاد الدولي هيليوس (متخيَّل)" },
    type: "permanente",
    futur: true,
    tags: ["fusion", "électricité"],
  },
  {
    id: "microcredit",
    salle: "societe",
    annee: 2006,
    titre: { fr: "Le microcrédit, Prix Nobel de la paix", ar: "القروض الصغرى، جائزة نوبل للسلام" },
    resume: {
      fr: "De petits prêts qui permettent à des millions de personnes de sortir de la pauvreté.",
      ar: "قروض صغيرة تمكّن ملايين الأشخاص من الخروج من الفقر.",
    },
    histoire: {
      fr: "Muhammad Yunus et la Grameen Bank reçoivent le Prix Nobel de la paix pour avoir prêté à ceux que les banques ignoraient, surtout des femmes entrepreneures.",
      ar: "حصل محمد يونس وبنك غرامين على جائزة نوبل للسلام لإقراضهم من تجاهلتهم البنوك، خاصة النساء صاحبات المشاريع.",
    },
    impact: {
      fr: "Le modèle a inspiré la finance solidaire et les tontines numériques de 2046.",
      ar: "ألهم النموذج التمويل التضامني والصناديق التشاركية الرقمية في 2046.",
    },
    inventeurs: { fr: "Muhammad Yunus & Grameen Bank", ar: "محمد يونس وبنك غرامين" },
    type: "permanente",
    futur: false,
    tags: ["nobel", "économie solidaire"],
  },
  {
    id: "langues-sauvees",
    salle: "societe",
    annee: 2042,
    titre: { fr: "Les langues en danger sauvées", ar: "إنقاذ اللغات المهدّدة" },
    resume: {
      fr: "Des milliers de langues menacées, dont l'amazigh, retrouvent des locuteurs.",
      ar: "آلاف اللغات المهدّدة، ومنها الأمازيغية، تستعيد متحدّثيها.",
    },
    histoire: {
      fr: "Anciens, linguistes et IA travaillent ensemble pour enregistrer, enseigner et traduire les langues orales. Les enfants les apprennent à l'école comme sur leur téléphone.",
      ar: "يعمل الكبار واللسانيون والذكاء الاصطناعي معًا لتسجيل اللغات الشفوية وتعليمها وترجمتها. يتعلّمها الأطفال في المدرسة كما على هواتفهم.",
    },
    impact: {
      fr: "En 2046, plus aucune langue ne disparaît faute de transmission.",
      ar: "في 2046، لم تعد أي لغة تندثر بسبب انقطاع التوارث.",
    },
    inventeurs: { fr: "Communautés locuteurs & projet Babel Commun (imaginé)", ar: "مجتمعات المتحدّثين ومشروع بابل المشترك (متخيَّل)" },
    type: "ephemere",
    futur: true,
    tags: ["culture", "patrimoine"],
  },
  {
    id: "constitution-2014",
    salle: "tunisie",
    annee: 2014,
    titre: { fr: "La Constitution tunisienne de 2014", ar: "الدستور التونسي لسنة 2014" },
    resume: {
      fr: "Un texte adopté par consensus après trois ans de débats.",
      ar: "نصّ اعتُمد بالتوافق بعد ثلاث سنوات من النقاش.",
    },
    histoire: {
      fr: "Le 26 janvier 2014, l'Assemblée nationale constituante adopte la nouvelle Constitution à une très large majorité. Elle consacre notamment l'égalité entre citoyennes et citoyens.",
      ar: "في 26 جانفي 2014، صادق المجلس الوطني التأسيسي على الدستور الجديد بأغلبية واسعة جدًا. وهو يكرّس خاصة المساواة بين المواطنات والمواطنين.",
    },
    impact: {
      fr: "Un moment de dialogue national étudié comme exemple de transition par le consensus.",
      ar: "لحظة حوار وطني تُدرَس نموذجًا للانتقال بالتوافق.",
    },
    inventeurs: { fr: "Assemblée nationale constituante", ar: "المجلس الوطني التأسيسي" },
    type: "permanente",
    futur: false,
    tags: ["droits", "citoyenneté"],
  },
  {
    id: "loi-anti-discrimination",
    salle: "tunisie",
    annee: 2018,
    titre: { fr: "La loi contre la discrimination raciale", ar: "قانون القضاء على التمييز العنصري" },
    resume: {
      fr: "La Tunisie devient le premier pays arabe à pénaliser la discrimination raciale.",
      ar: "تونس أول بلد عربي يجرّم التمييز العنصري.",
    },
    histoire: {
      fr: "Après des années de mobilisation d'associations et de militantes, la loi organique n° 2018-50 du 23 octobre 2018 définit et sanctionne toutes les formes de discrimination raciale.",
      ar: "بعد سنوات من نضال الجمعيات والناشطات، يعرّف القانون الأساسي عدد 50 لسنة 2018 المؤرّخ في 23 أكتوبر 2018 كل أشكال التمييز العنصري ويعاقب عليها.",
    },
    impact: {
      fr: "Une référence juridique pour toute la région, enseignée dans les écoles en 2046.",
      ar: "مرجع قانوني لكامل المنطقة، يُدرَّس في المدارس سنة 2046.",
    },
    inventeurs: { fr: "Société civile tunisienne & Assemblée des représentants du peuple", ar: "المجتمع المدني التونسي ومجلس نواب الشعب" },
    type: "ephemere",
    futur: false,
    tags: ["droits", "égalité"],
  },
  {
    id: "ecole-kairouan",
    salle: "tunisie",
    annee: 2030,
    titre: { fr: "L'école numérique ouverte de Kairouan", ar: "المدرسة الرقمية المفتوحة بالقيروان" },
    resume: {
      fr: "Une école du code gratuite, sans professeurs fixes ni frais d'inscription.",
      ar: "مدرسة برمجة مجانية، دون أساتذة قارّين ولا رسوم تسجيل.",
    },
    histoire: {
      fr: "Dans la ville des savants, des étudiants créent une école où l'on apprend en projets, entre pairs, 24 h sur 24. Elle accueille les jeunes de tout le centre de la Tunisie.",
      ar: "في مدينة العلماء، ينشئ طلبة مدرسة يُتعلَّم فيها بالمشاريع وبين الأقران على مدار الساعة. وتستقبل شباب كامل الوسط التونسي.",
    },
    impact: {
      fr: "Ses anciens élèves ont fondé une grande partie des start-up du Maghreb en 2046.",
      ar: "أسّس قدماؤها جزءًا كبيرًا من الشركات الناشئة في المغرب العربي سنة 2046.",
    },
    inventeurs: { fr: "Étudiants et associations de Kairouan (imaginé)", ar: "طلبة وجمعيات القيروان (متخيَّل)" },
    type: "permanente",
    futur: true,
    tags: ["éducation", "numérique"],
  },
];

export const visites: Visite[] = [
  {
    slug: "hasards-heureux",
    titre: { fr: "Les hasards heureux", ar: "الصدف السعيدة" },
    description: {
      fr: "Quand la curiosité et l'imprévu changent le monde.",
      ar: "حين يغيّر الفضول وغير المتوقَّع العالم.",
    },
    etapes: ["crispr", "arnm", "ondes-gravitationnelles", "alphago", "alphafold"],
  },
  {
    slug: "sauver-la-planete",
    titre: { fr: "Sauver la planète", ar: "إنقاذ الكوكب" },
    description: {
      fr: "Des accords mondiaux aux oasis intelligentes.",
      ar: "من الاتفاقيات العالمية إلى الواحات الذكية.",
    },
    etapes: ["accord-paris", "couche-ozone", "loi-restauration-nature", "solaire-pas-cher", "algues-co2", "oasis-tozeur", "dessalement-carthage", "recifs"],
  },
  {
    slug: "vers-les-etoiles",
    titre: { fr: "Vers les étoiles", ar: "نحو النجوم" },
    description: {
      fr: "De Challenge One à la base lunaire.",
      ar: "من « تحدّي 1 » إلى القاعدة القمرية.",
    },
    etapes: ["philae", "trou-noir", "jwst", "challenge-one", "vol-mars", "base-lunaire", "tunisat-2045"],
  },
];
