import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getDict, isLocale } from "@/i18n/dict";
import { getVisites } from "@/lib/museum";
import { PageHeader } from "@/components/PageHeader";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { TourCard } from "@/components/TourCard";

export async function generateMetadata({ params }: PageProps<"/[lang]/visites">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? { title: getDict(lang).visites.title } : {};
}

export default async function VisitesPage({ params }: PageProps<"/[lang]/visites">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang);
  const visites = await getVisites();

  return (
    <>
      <PageHeader
        title={t.visites.title}
        lead={t.visites.lead}
        kicker={<Breadcrumbs label={t.expo.breadcrumb} items={[{ href: `/${lang}`, label: t.nav.accueil }, { label: t.visites.title }]} />}
      />
      <div className="mx-auto max-w-[90rem] px-4 py-12 sm:px-6 lg:px-10">
        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visites.map((v) => (
            <li key={v.slug}>
              <TourCard
                layout="column"
                visite={v}
                lang={lang}
                labels={{ min: t.visites.min, steps: t.visites.steps, start: t.visites.start }}
              />
            </li>
          ))}
        </ul>
        <section className="mt-14 grid gap-4 rounded-lg border border-stone-200 bg-stone-200/50 p-8 md:grid-cols-[16rem_1fr]">
          <h2 className="font-display text-3xl font-semibold">{t.visites.how}</h2>
          <p className="max-w-2xl leading-relaxed text-charcoal/80">{t.visites.howText}</p>
        </section>
      </div>
    </>
  );
}
