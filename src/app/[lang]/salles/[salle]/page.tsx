import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getDict, isLocale, locales } from "@/i18n/dict";
import { getExhibits, getExhibitsBySalle, getSalle, getSalles } from "@/lib/museum";
import { PageHeader } from "@/components/PageHeader";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ExhibitCard } from "@/components/ExhibitCard";
import { ExhibitFilter } from "@/components/ExhibitFilter";
import { RoomCard } from "@/components/RoomCard";
import { Arrow } from "@/components/Arrow";
import { imageFor } from "@/data/images";
import { escapeDict } from "@/data/escape";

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
  const [exhibits, salles, all] = await Promise.all([getExhibitsBySalle(slug), getSalles(), getExhibits()]);
  const index = salles.findIndex((s) => s.slug === slug);
  // Salles voisines (suivantes dans l'ordre du musée, en boucle)
  const related = [1, 2, 3].map((k) => salles[(index + k) % salles.length]).filter((s) => s.slug !== slug);
  const esc = escapeDict[lang];

  return (
    <>
      <PageHeader
        title={salle.nom[lang]}
        lead={salle.description[lang]}
        image={imageFor(`salle-${salle.slug}`)}
        eyebrow={`${t.salle.room} ${String(index + 1).padStart(2, "0")}`}
        kicker={
          <Breadcrumbs
            light
            label={t.expo.breadcrumb}
            items={[
              { href: `/${lang}`, label: t.nav.accueil },
              { href: `/${lang}/salles`, label: t.nav.salles },
              { label: salle.nom[lang] },
            ]}
          />
        }
      >
        <p className="mt-8 inline-flex rounded-full border border-white/40 px-4 py-1.5 font-mono text-sm text-white">
          {exhibits.length} {t.salle.count}
        </p>
      </PageHeader>

      <div className="mx-auto max-w-[90rem] px-4 py-12 sm:px-6 lg:px-10">
        {slug === "tunisie" && (
          <Link
            href={`/${lang}/archives`}
            className="group mb-12 grid overflow-hidden rounded-lg bg-navy-900 text-stone-100 sm:grid-cols-[16rem_1fr]"
          >
            <div className="relative min-h-40 bg-navy-700">
              {imageFor("page-escape") && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={imageFor("page-escape")!} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
              )}
            </div>
            <div className="flex flex-col gap-2 p-6 sm:flex-row sm:items-center sm:gap-6">
              <div className="flex-1">
                <p className="eyebrow text-brass-500">{esc.badge}</p>
                <p className="mt-2 font-display text-3xl font-semibold">{esc.title}</p>
                <p className="mt-1 text-stone-200">{esc.lead}</p>
              </div>
              <span className="mt-3 inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-brass-500 px-6 py-3 font-semibold text-navy-900 sm:mt-0">
                {esc.start} <Arrow />
              </span>
            </div>
          </Link>
        )}

        <ExhibitFilter
          labels={{
            all: t.salle.all,
            permanente: t.salle.permanente,
            ephemere: t.salle.ephemere,
            filter: t.salle.filter,
            empty: t.salle.empty,
            reset: t.salle.reset,
          }}
          items={exhibits.map((e) => ({
            id: e.id,
            type: e.type,
            node: <ExhibitCard exhibit={e} lang={lang} t={t} />,
          }))}
        />
      </div>

      <section className="border-t border-stone-200 bg-stone-200/40" aria-labelledby="others">
        <div className="mx-auto max-w-[90rem] px-4 py-14 sm:px-6 lg:px-10">
          <h2 id="others" className="font-display text-3xl font-semibold">
            {t.salle.others}
          </h2>
          <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:max-w-4xl">
            {related.map((s) => (
              <li key={s.slug}>
                <RoomCard
                  salle={s}
                  index={salles.indexOf(s)}
                  count={all.filter((e) => e.salle === s.slug).length}
                  lang={lang}
                  labels={{ count: t.salle.count, discover: t.salle.discover }}
                />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
