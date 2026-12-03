import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getDict, isLocale, locales } from "@/i18n/dict";
import { getExhibitsBySalle, getSalle, getSalles } from "@/lib/museum";
import { PageHeader } from "@/components/PageHeader";
import { ExhibitCard } from "@/components/ExhibitCard";
import { ExhibitFilter } from "@/components/ExhibitFilter";
import { imageFor } from "@/data/images";

export async function generateStaticParams() {
  const salles = await getSalles();
  return locales.flatMap((lang) => salles.map((s) => ({ lang, salle: s.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/salles/[salle]">): Promise<Metadata> {
  const { lang, salle } = await params;
  if (!isLocale(lang)) return {};
  const s = await getSalle(salle);
  return s ? { title: s.nom[lang], description: s.description[lang] } : {};
}

export default async function SallePage({ params }: PageProps<"/[lang]/salles/[salle]">) {
  const { lang, salle: slug } = await params;
  if (!isLocale(lang)) notFound();
  const salle = await getSalle(slug);
  if (!salle) notFound();
  const t = getDict(lang);
  const exhibits = await getExhibitsBySalle(slug);

  return (
    <>
      <PageHeader
        title={salle.nom[lang]}
        lead={salle.description[lang]}
        color={salle.couleur}
        image={imageFor(`salle-${salle.slug}`)}
        kicker={
          <Link href={`/${lang}/salles`} className="text-sm text-brume hover:text-lune">
            <span aria-hidden="true" className="inline-block rtl:rotate-180">
              ←
            </span>{" "}
            {t.salle.back}
          </Link>
        }
      >
        <p className="mt-6 text-5xl" aria-hidden="true">
          {salle.icone}
        </p>
      </PageHeader>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <ExhibitFilter
          labels={{ all: t.salle.all, permanente: t.salle.permanente, ephemere: t.salle.ephemere, filter: t.salle.filter }}
          items={exhibits.map((e) => ({
            id: e.id,
            type: e.type,
            node: <ExhibitCard exhibit={e} salle={salle} lang={lang} t={t} />,
          }))}
        />
      </div>
    </>
  );
}
