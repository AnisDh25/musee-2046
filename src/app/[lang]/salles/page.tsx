import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getDict, isLocale } from "@/i18n/dict";
import { getExhibits, getSalles } from "@/lib/museum";
import { PageHeader } from "@/components/PageHeader";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { RoomCard } from "@/components/RoomCard";

export async function generateMetadata({ params }: PageProps<"/[lang]/salles">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? { title: getDict(lang).salle.pageTitle } : {};
}

export default async function SallesPage({ params }: PageProps<"/[lang]/salles">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang);
  const [salles, exhibits] = await Promise.all([getSalles(), getExhibits()]);

  return (
    <>
      <PageHeader
        title={t.salle.pageTitle}
        lead={t.salle.intro}
        kicker={<Breadcrumbs label={t.expo.breadcrumb} items={[{ href: `/${lang}`, label: t.nav.accueil }, { label: t.nav.salles }]} />}
      />
      <div className="mx-auto max-w-[90rem] px-4 py-12 sm:px-6 lg:px-10">
        <p className="mb-8 text-sm text-grey-500">{t.home.fadingHint}</p>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {salles.map((s, i) => (
            <li key={s.slug}>
              <RoomCard
                detailed
                salle={s}
                index={i}
                count={exhibits.filter((e) => e.salle === s.slug).length}
                lang={lang}
                labels={{ count: t.salle.count, discover: t.salle.discover }}
              />
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
