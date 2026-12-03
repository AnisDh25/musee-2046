import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getDict, isLocale } from "@/i18n/dict";
import { PageHeader } from "@/components/PageHeader";

export async function generateMetadata({ params }: PageProps<"/[lang]/a-propos">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? { title: getDict(lang).apropos.title } : {};
}

const content = {
  fr: [
    {
      h: "L'histoire",
      p: "En saisissant n'importe quoi dans le prompt d'une obscure IA, nous avons été projetés vingt ans dans le futur. En 2046, malgré des évènements parfois terribles, l'Humanité a trouvé un moyen de vivre et de se développer de manière intelligente. De retour en 2026, nos souvenirs du futur commencent déjà à s'effacer : ce musée est notre façon de les sauver et de les partager.",
    },
    {
      h: "Un musée pour toutes et tous",
      p: "Le musée est bilingue français / arabe, utilisable au clavier, compatible lecteurs d'écran, et propose un mode contraste élevé, un texte agrandi, une police très lisible, la réduction des animations et la lecture audio de chaque exposition.",
    },
    {
      h: "Vrai ou imaginé ?",
      p: "Les expositions de 2006 à 2026 racontent des réussites réelles. Celles datées de 2027 à 2046 sont des souvenirs du futur imaginés par l'équipe, signalés par l'étiquette « Souvenir du futur ».",
    },
    {
      h: "L'équipe",
      p: "Réalisé depuis la Tunisie pendant La Nuit de l'Info 2026, du jeudi 3 décembre 16h39 au vendredi 4 décembre 8h01.",
    },
  ],
  ar: [
    {
      h: "القصة",
      p: "بكتابة أيّ شيء في ذكاء اصطناعي غامض، وجدنا أنفسنا بعد عشرين سنة في المستقبل. في 2046، ورغم أحداث قاسية أحيانًا، وجدت البشرية طريقة للعيش والتطوّر بذكاء. وبعد عودتنا إلى 2026، بدأت ذكرياتنا عن المستقبل تتلاشى: هذا المتحف هو وسيلتنا لإنقاذها ومشاركتها.",
    },
    {
      h: "متحف للجميع",
      p: "المتحف ثنائي اللغة فرنسي / عربي، قابل للاستخدام بلوحة المفاتيح ومتوافق مع قارئات الشاشة، ويوفّر وضع التباين العالي وتكبير النص وخطًا سهل القراءة وتقليل الحركة والاستماع الصوتي لكل معرض.",
    },
    {
      h: "حقيقي أم متخيَّل؟",
      p: "تروي معارض الفترة من 2006 إلى 2026 إنجازات حقيقية. أما المؤرّخة من 2027 إلى 2046 فهي ذكريات من المستقبل تخيّلها الفريق، وتحمل علامة « ذكرى من المستقبل ».",
    },
    {
      h: "الفريق",
      p: "أُنجز من تونس خلال ليلة الإعلامية 2026، من الخميس 3 ديسمبر الساعة 16:39 إلى الجمعة 4 ديسمبر الساعة 8:01.",
    },
  ],
};

export default async function AProposPage({ params }: PageProps<"/[lang]/a-propos">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang);
  return (
    <>
      <PageHeader title={t.apropos.title} />
      <div className="mx-auto max-w-3xl space-y-10 px-4 py-12 sm:px-6">
        {content[lang].map((s) => (
          <section key={s.h}>
            <h2 className="font-display text-2xl font-bold text-lune">{s.h}</h2>
            <p className="mt-3 text-lg leading-relaxed">{s.p}</p>
          </section>
        ))}
      </div>
    </>
  );
}
