import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getDict, isLocale } from "@/i18n/dict";
import { getExhibits, getSalles } from "@/lib/museum";
import { PageHeader } from "@/components/PageHeader";
import { Timeline } from "@/components/Timeline";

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
      <PageHeader title={t.frise.title} lead={t.frise.lead} />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <Timeline
          lang={lang}
          labels={{ allHalls: t.frise.allHalls, now: t.frise.now, future: t.expo.future, real: t.expo.real }}
          salles={salles.map((s) => ({ slug: s.slug, nom: s.nom[lang], couleur: s.couleur, icone: s.icone }))}
          items={exhibits.map((e) => ({
            id: e.id,
            annee: e.annee,
            titre: e.titre[lang],
            resume: e.resume[lang],
            salle: e.salle,
            futur: e.futur,
          }))}
        />
      </div>
    </>
  );
}
