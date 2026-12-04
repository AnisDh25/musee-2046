import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getDict, isLocale } from "@/i18n/dict";
import { PageHeader } from "@/components/PageHeader";
import { getExhibits, getSalles } from "@/lib/museum";
import { imageFor } from "@/data/images";

export async function generateMetadata({ params }: PageProps<"/[lang]/a-propos">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? { title: getDict(lang).apropos.title } : {};
}

const content = {
  fr: [
    {
      id: "pourquoi",
      h: "Pourquoi 2046 ?",
      p: "En saisissant n'importe quoi dans le prompt d'une obscure IA, nous avons été projetés vingt ans dans le futur. En 2046, malgré des évènements parfois terribles, l'Humanité a trouvé un moyen de vivre et de se développer de manière intelligente. De retour en 2026, nos souvenirs du futur commencent déjà à s'effacer : ce musée est notre façon de les sauver et de les partager.",
    },
    {
      id: "accessibilite",
      h: "Un musée pour toutes et tous",
      p: "Le musée est bilingue français / arabe, utilisable au clavier, compatible lecteurs d'écran, et propose un mode contraste élevé, un texte agrandi, une police très lisible, la réduction des animations et la lecture audio de chaque exposition.",
    },
    {
      id: "methode",
      h: "Vrai ou imaginé ?",
      p: "Les expositions de 2006 à 2026 racontent des réussites réelles. Celles datées de 2027 à 2046 sont des souvenirs du futur imaginés par l'équipe, signalés par l'étiquette « Souvenir du futur ».",
    },
    {
      id: "equipe",
      h: "L'équipe",
      p: "Réalisé depuis la Tunisie pendant La Nuit de l'Info 2026, du jeudi 3 décembre 16h39 au vendredi 4 décembre 8h01.",
    },
  ],
  ar: [
    {
      id: "pourquoi",
      h: "لماذا 2046؟",
      p: "بكتابة أيّ شيء في ذكاء اصطناعي غامض، وجدنا أنفسنا بعد عشرين سنة في المستقبل. في 2046، ورغم أحداث قاسية أحيانًا، وجدت البشرية طريقة للعيش والتطوّر بذكاء. وبعد عودتنا إلى 2026، بدأت ذكرياتنا عن المستقبل تتلاشى: هذا المتحف هو وسيلتنا لإنقاذها ومشاركتها.",
    },
    {
      id: "accessibilite",
      h: "متحف للجميع",
      p: "المتحف ثنائي اللغة فرنسي / عربي، قابل للاستخدام بلوحة المفاتيح ومتوافق مع قارئات الشاشة، ويوفّر وضع التباين العالي وتكبير النص وخطًا سهل القراءة وتقليل الحركة والاستماع الصوتي لكل معرض.",
    },
    {
      id: "methode",
      h: "حقيقي أم متخيَّل؟",
      p: "تروي معارض الفترة من 2006 إلى 2026 إنجازات حقيقية. أما المؤرّخة من 2027 إلى 2046 فهي ذكريات من المستقبل تخيّلها الفريق، وتحمل علامة « ذكرى من المستقبل ».",
    },
    {
      id: "equipe",
      h: "الفريق",
      p: "أُنجز من تونس خلال ليلة الإعلامية 2026، من الخميس 3 ديسمبر الساعة 16:39 إلى الجمعة 4 ديسمبر الساعة 8:01.",
    },
  ],
};

export default async function AProposPage({ params }: PageProps<"/[lang]/a-propos">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang);
  const [salles, exhibits] = await Promise.all([getSalles(), getExhibits()]);
  const [first, ...rest] = content[lang];
  const detail = imageFor("salle-tunisie");
  return (
    <>
      <PageHeader
        image={imageFor("page-a-propos") ?? imageFor("salle-tunisie")}
        eyebrow={t.apropos.eyebrow}
        title={t.apropos.title}
        lead={t.apropos.lead}
      >
        <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
          {[
            [salles.length, t.home.statsShort[0]],
            [exhibits.length, t.home.statsShort[1]],
            ["2046", t.tagline],
          ].map(([n, label]) => (
            <div key={String(label)} className="flex flex-col-reverse">
              <dt className="text-xs text-stone-200/80">{label}</dt>
              <dd className="font-mono text-2xl text-white">{n}</dd>
            </div>
          ))}
        </dl>
      </PageHeader>

      <section id={first.id} className="mx-auto grid max-w-[90rem] gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-10">
        <div>
          <h2 className="font-display text-4xl font-semibold">{first.h}</h2>
          <p className="mt-5 text-lg leading-relaxed text-charcoal/85">{first.p}</p>
        </div>
        {detail && (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img src={detail} alt="" loading="lazy" className="aspect-[3/2] w-full rounded-lg object-cover" />
        )}
      </section>

      <div className="border-t border-stone-200 bg-stone-200/40">
        <div className="mx-auto grid max-w-[90rem] gap-10 px-4 py-16 sm:px-6 md:grid-cols-3 lg:px-10">
          {rest.map((s) => (
            <section key={s.id} id={s.id} className="scroll-mt-24 border-t-2 border-brass-500 pt-6">
              <h2 className="font-display text-2xl font-semibold">{s.h}</h2>
              <p className="mt-3 leading-relaxed text-charcoal/80">{s.p}</p>
            </section>
          ))}
        </div>
      </div>

      <section className="border-t border-stone-200 bg-white">
        <div className="mx-auto flex max-w-[90rem] flex-col gap-4 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-10">
          <div>
            <p className="eyebrow text-charcoal">{lang === "fr" ? "Transparence" : "الشفافية"}</p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-navy-900">{lang === "fr" ? "Vos données et votre confidentialité" : "بياناتك وخصوصيتك"}</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-charcoal/75">{lang === "fr" ? "Consultez les données utilisées par le musée, les durées de conservation et vos choix de mesure d’audience." : "اطّلع على البيانات التي يستخدمها المتحف ومدد الاحتفاظ وخيارات قياس الزيارات."}</p>
          </div>
          <Link href={`/${lang}/confidentialite`} className="inline-flex shrink-0 items-center justify-center rounded-full border border-navy-900 px-5 py-3 text-sm font-semibold text-navy-900 transition hover:bg-navy-900 hover:text-white">
            {lang === "fr" ? "Lire la politique de confidentialité" : "قراءة سياسة الخصوصية"}
          </Link>
        </div>
      </section>
    </>
  );
}
