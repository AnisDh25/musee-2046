import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { MemoryRoulette } from "@/components/MemoryRoulette";
import { getExhibits, getSalles } from "@/lib/museum";
import { getDict, isLocale } from "@/i18n/dict";

export async function generateMetadata({ params }: PageProps<"/[lang]/roue">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? { title: getDict(lang).roulette.title, description: getDict(lang).roulette.lead } : {};
}

export default async function MemoryRoulettePage({ params }: PageProps<"/[lang]/roue">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang);
  const [rooms, exhibits] = await Promise.all([getSalles(), getExhibits()]);

  return (
    <>
      <div className="mx-auto max-w-[90rem] px-4 pt-6 sm:px-6 lg:px-10">
        <Breadcrumbs
          label={t.expo.breadcrumb}
          items={[{ href: `/${lang}`, label: t.nav.accueil }, { label: t.nav.roulette }]}
        />
      </div>
      <MemoryRoulette lang={lang} rooms={rooms} exhibits={exhibits} copy={t.roulette} account={t.compte} />
    </>
  );
}
