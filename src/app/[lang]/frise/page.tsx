import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getDict, isLocale } from "@/i18n/dict";
import { getExhibits, getSalles } from "@/lib/museum";
import { PageHeader } from "@/components/PageHeader";
import { Timeline } from "@/components/Timeline";
import { imageFor } from "@/data/images";

export async function generateMetadata({ params }: PageProps<"/[lang]/frise">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? { title: getDict(lang).nav.frise } : {};
}

export default async function FrisePage({ params }: PageProps<"/[lang]/frise">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang);
  const [exhibits, salles] = await Promise.all([getExhibits(), getSalles()]);

  return (
    <>
      <PageHeader
        dark
        image={imageFor("page-frise") ?? imageFor("salle-espace")}
        eyebrow={t.frise.eyebrow}
        title={t.frise.title}
        lead={t.frise.lead}
      />
      <div className="mx-auto max-w-[90rem] px-4 py-12 sm:px-6 lg:px-10">
        <Timeline
          lang={lang}
          labels={{
            allHalls: t.frise.allHalls,
            now: t.frise.now,
            future: t.expo.future,
            real: t.expo.real,
            filterAll: t.frise.filterAll,
            filterReal: t.frise.filterReal,
            filterFuture: t.frise.filterFuture,
            filterKind: t.frise.filterKind,
            filterHall: t.frise.filterHall,
            empty: t.frise.empty,
            open: t.frise.open,
          }}
          salles={salles.map((s) => ({ slug: s.slug, nom: s.nom[lang] }))}
          items={exhibits.map((e) => ({
            id: e.id,
            annee: e.annee,
            titre: e.titre[lang],
            resume: e.resume[lang],
            salle: e.salle,
            futur: e.futur,
            image: imageFor(e.id),
          }))}
        />
      </div>
    </>
  );
}
