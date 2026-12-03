import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { getDict, isLocale } from "@/i18n/dict";
import { getExhibits, getSalles, getTopVues } from "@/lib/museum";
import type { Exhibit, Locale, Salle } from "@/data/museum";
import type { Dict } from "@/i18n/dict";
import { ExhibitCard } from "@/components/ExhibitCard";
import { FadingMemory } from "@/components/FadingMemory";
import { TunisianDoor } from "@/components/TunisianDoor";
import { imageFor } from "@/data/images";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang);
  const [salles, exhibits] = await Promise.all([getSalles(), getExhibits()]);
  const heroImg = imageFor("salle-tunisie");

  return (
    <>
      <TunisianDoor t={t} />
      {/* Hero */}
      <section className="bg-zellige relative isolate overflow-hidden border-b border-white/10">
        {heroImg && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={heroImg} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-30" />
            <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-nuit via-nuit/85 to-nuit/40 rtl:bg-gradient-to-l" />
          </>
        )}
        {/* Croissant de lune */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -end-10 -top-16 h-[22rem] w-[22rem] rounded-full shadow-[inset_-80px_40px_0_0_#f6c945] [filter:drop-shadow(0_0_50px_rgba(246,201,69,0.45))]"
        />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 md:py-32">
          <p className="mb-4 inline-block rounded-full border border-lune/40 bg-nuit/70 px-4 py-1 text-sm text-lune">
            {t.home.kicker}
          </p>
          <p
            className="glitch w-fit font-display text-6xl font-bold tracking-tight text-lune tabular-nums sm:text-8xl"
            data-text="2026 → 2046"
            aria-hidden="true"
            dir="ltr"
          >
            2026 → 2046
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl leading-tight font-bold sm:text-5xl">
            {t.home.title}
          </h1>
          <p className="mt-6 max-w-2xl rounded-2xl bg-nuit/70 p-4 text-lg leading-relaxed text-brume backdrop-blur-sm">
            {t.home.lead}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={`/${lang}/salles`}
              className="rounded-full bg-lune px-7 py-3.5 text-lg font-bold text-nuit shadow-lg shadow-lune/20 hover:brightness-110"
            >
              {t.home.cta}
            </Link>
            <Link
              href={`/${lang}/frise`}
              className="rounded-full border border-white/20 bg-nuit/60 px-7 py-3.5 text-lg font-semibold hover:border-lune"
            >
              {t.home.cta2}
            </Link>
          </div>
          <dl className="mt-12 grid max-w-xl grid-cols-3 gap-4">
            {[
              [exhibits.length, t.home.stats[0]],
              [salles.length, t.home.stats[1]],
              [40, t.home.stats[2]],
            ].map(([n, label]) => (
              <div key={String(label)} className="rounded-2xl border border-white/10 bg-nuit/70 p-4">
                <dt className="sr-only">{label}</dt>
                <dd>
                  <span className="block font-display text-3xl font-bold text-lune">{n}</span>
                  <span className="text-sm text-brume">{label}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Salles */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6" aria-labelledby="salles-title">
        <h2 id="salles-title" className="font-display text-3xl font-bold">
          {t.home.hallsTitle}
        </h2>
        <p className="mt-2 text-brume">{t.home.fadingHint}</p>
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {salles.map((s) => {
            const count = exhibits.filter((e) => e.salle === s.slug).length;
            const img = imageFor(`salle-${s.slug}`);
            return (
              <li key={s.slug} className={s.slug === "tunisie" ? "sm:col-span-2" : ""}>
                <FadingMemory id={`salle-${s.slug}`} className="h-full rounded-3xl" minDelay={14000}>
                  <Link
                    href={`/${lang}/salles/${s.slug}`}
                    className="bg-zellige group relative isolate flex h-full min-h-64 flex-col justify-between gap-6 overflow-hidden rounded-3xl border border-white/10 p-6 transition hover:-translate-y-1 hover:border-lune/60"
                    style={{ backgroundColor: `${s.couleur}1f` }}
                  >
                    {img && (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={img} alt="" loading="lazy" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-70 transition duration-500 group-hover:scale-105" />
                        <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-nuit via-nuit/70 to-nuit/10" />
                      </>
                    )}
                    <span className="text-4xl" aria-hidden="true">
                      {s.icone}
                    </span>
                    <span>
                      <span className="block font-display text-2xl font-bold group-hover:text-lune">
                        {s.nom[lang]}
                      </span>
                      <span className="mt-1 block text-sm text-brume">{s.description[lang]}</span>
                      <span className="mt-3 block text-xs font-semibold" style={{ color: s.couleur }}>
                        {count} {t.salle.count}
                      </span>
                    </span>
                  </Link>
                </FadingMemory>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Les plus visitées */}
      <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6" aria-labelledby="top-title">
        <h2 id="top-title" className="font-display text-3xl font-bold">
          {t.home.topTitle}
        </h2>
        <Suspense fallback={<div className="mt-8 h-72 animate-pulse rounded-3xl bg-nuit-2" />}>
          <TopVisited lang={lang} t={t} salles={salles} exhibits={exhibits} />
        </Suspense>
      </section>
    </>
  );
}

async function TopVisited({
  lang,
  t,
  salles,
  exhibits,
}: {
  lang: Locale;
  t: Dict;
  salles: Salle[];
  exhibits: Exhibit[];
}) {
  await connection();
  const top = await getTopVues(4);
  const salleBySlug = new Map(salles.map((s) => [s.slug, s]));
  const topExhibits = top
    .map((v) => exhibits.find((e) => e.id === v.exhibit_id))
    .filter((e) => e !== undefined);
  const featured = topExhibits.length ? topExhibits : exhibits.filter((e) => e.futur).slice(0, 4);
  return (
    <>
      {!topExhibits.length && <p className="mt-2 text-brume">{t.home.topEmpty}</p>}
      <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {featured.map((e) => (
          <li key={e.id}>
            <ExhibitCard exhibit={e} salle={salleBySlug.get(e.salle)} lang={lang} t={t} />
          </li>
        ))}
      </ul>
    </>
  );
}
