import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { getDict, isLocale } from "@/i18n/dict";
import { getExhibits, getSalles, getTopVues, getVisites } from "@/lib/museum";
import type { Exhibit, Locale, Salle } from "@/data/museum";
import type { Dict } from "@/i18n/dict";
import { ExhibitCard } from "@/components/ExhibitCard";
import { RoomCard } from "@/components/RoomCard";
import { TourCard } from "@/components/TourCard";
import { TunisianDoor } from "@/components/TunisianDoor";
import { Arrow } from "@/components/Arrow";
import { imageFor } from "@/data/images";

/** Jalons de la frise d'accueil : choisis dans les données, du réel vers l'imaginé. */
const MILESTONES = ["smartphone", "accord-paris", "arnm", "vol-mars", "tunisat-2045"];

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang);
  const [salles, exhibits, visites] = await Promise.all([getSalles(), getExhibits(), getVisites()]);
  const heroImg = imageFor("home-hero") ?? imageFor("salle-tunisie");
  const friseImg = imageFor("page-frise") ?? imageFor("salle-espace");
  const years = 2046 - 2006; // portée du musée, pas seulement des œuvres
  const milestones = MILESTONES.map((id) => exhibits.find((e) => e.id === id)).filter((e) => e !== undefined);

  const stats = [
    { n: salles.length, label: t.home.statsShort[0], icon: <IconHall /> },
    { n: exhibits.length, label: t.home.statsShort[1], icon: <IconLayers /> },
    { n: `${years} ${t.home.years}`, label: t.home.statsShort[2], icon: <IconCalendar /> },
  ];

  return (
    <>
      <TunisianDoor t={t} lang={lang} />

      {/* 1 — Hero : architecture de Sidi Bou Saïd, texte sur voile marine */}
      <section className="dark-zone relative isolate overflow-hidden">
        {heroImg && (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={heroImg}
            alt=""
            fetchPriority="high"
            className="absolute inset-0 -z-10 h-full w-full object-cover object-[70%_center] rtl:object-[30%_center]"
          />
        )}
        <span
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-r from-navy-900 via-navy-900/80 to-navy-900/0 rtl:bg-gradient-to-l max-lg:bg-navy-900/70"
        />
        {/* Décor du patrimoine tunisien : cortège de machmoum et musiciens, propre à l'accueil. */}
        <iframe
          src="/tunisian-parade.html"
          title="Illustration décorative d'un cortège tunisien avec vendeur de machmoum et musiciens"
          aria-hidden="true"
          tabIndex={-1}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[132px] w-full border-0 sm:h-[155px]"
        />
        <div className="relative z-20 mx-auto flex min-h-[min(88vh,46rem)] max-w-[90rem] flex-col justify-center px-4 pt-16 pb-40 sm:px-6 sm:pb-44 lg:px-10">
          <div className="max-w-2xl">
            <h1 className="font-display text-5xl leading-[1.02] font-medium text-white sm:text-7xl">{t.home.heroTitle}</h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-stone-200">{t.home.heroLead}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href={`/${lang}/salles`}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-brass-500 px-7 py-3.5 font-semibold text-navy-900 transition hover:bg-[#c7ad7d]"
              >
                {t.home.explore} <Arrow />
              </Link>
              <Link
                href={`/${lang}/frise`}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-stone-100/60 px-7 py-3.5 font-semibold text-white transition hover:border-white hover:bg-white/10"
              >
                {t.home.discoverFrise}
              </Link>
            </div>
            <dl className="mt-12 flex flex-wrap gap-y-4 divide-white/20 sm:divide-x rtl:sm:divide-x-reverse">
              {stats.map((s) => (
                <div key={s.label} className="flex items-center gap-3 pe-8 sm:ps-8 sm:first:ps-0">
                  <span className="text-stone-200">{s.icon}</span>
                  <div className="flex flex-col-reverse">
                    <dt className="text-xs text-stone-200/80">{s.label}</dt>
                    <dd className="font-mono text-lg text-white">{s.n}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <a
          href="#salles-title"
          aria-label={t.home.scroll}
          className="absolute end-6 bottom-40 z-20 hidden h-11 w-11 place-items-center rounded-full border border-white/50 text-white hover:bg-white/10 md:grid"
        >
          <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M8 2v11M4 9l4 4 4-4" />
          </svg>
        </a>
      </section>

      {/* 2 — Les salles */}
      <section className="mx-auto grid max-w-[90rem] gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[22rem_1fr] lg:items-center lg:px-10">
        <div>
          <p className="eyebrow text-charcoal">{t.home.hallsEyebrow}</p>
          <h2 id="salles-title" className="mt-4 scroll-mt-24 font-display text-4xl leading-tight font-semibold">
            <span dir="ltr">{salles.length}</span> {t.home.hallsHeading}
          </h2>
          <p className="mt-4 text-charcoal/75">{t.home.hallsLead}</p>
          <Link
            href={`/${lang}/salles`}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-navy-900 px-6 py-3 text-sm font-semibold text-stone-100 hover:bg-navy-700"
          >
            {t.home.hallsCta} <Arrow />
          </Link>
        </div>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
          {salles.map((s, i) => (
            <li key={s.slug}>
              <RoomCard
                salle={s}
                index={i}
                count={exhibits.filter((e) => e.salle === s.slug).length}
                lang={lang}
                labels={{ count: t.salle.count, discover: t.salle.discover }}
              />
            </li>
          ))}
        </ul>
      </section>

      {/* 3 — La frise (bandeau sombre) */}
      <section className="dark-zone relative isolate overflow-hidden">
        {friseImg && (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img src={friseImg} alt="" loading="lazy" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-45" />
        )}
        <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-navy-900 via-navy-900/85 to-navy-900/40 rtl:bg-gradient-to-l" />
        <div className="mx-auto grid max-w-[90rem] gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[22rem_1fr] lg:items-center lg:px-10">
          <div>
            <p className="eyebrow text-stone-200">{t.home.friseEyebrow}</p>
            <h2 className="mt-4 font-display text-4xl leading-tight font-semibold text-white">{t.home.friseHeading}</h2>
            <p className="mt-4 text-stone-200">{t.home.friseLead}</p>
            <Link
              href={`/${lang}/frise`}
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-stone-100/60 px-6 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
            >
              {t.home.friseCta} <Arrow />
            </Link>
          </div>
          <ol className="relative grid gap-4 md:grid-cols-5 md:gap-3" dir="ltr">
            <span aria-hidden="true" className="absolute top-[2.6rem] right-0 left-0 hidden h-px bg-stone-100/40 md:block" />
            {milestones.map((e, i) => {
              const last = i === milestones.length - 1;
              return (
                <li key={e.id} dir={lang === "ar" ? "rtl" : "ltr"}>
                  <Link href={`/${lang}/expo/${e.id}`} className="group flex gap-4 md:flex-col md:gap-0">
                    <span className={`font-mono text-xl md:mb-3 ${last ? "text-brass-500" : "text-white"}`} dir="ltr">
                      {e.annee}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`relative z-10 mt-2 hidden h-3 w-3 rounded-full border-2 md:block ${
                        last ? "border-brass-500 bg-brass-500 ring-4 ring-brass-500/30" : "border-navy-900 bg-brass-500"
                      }`}
                    />
                    <span
                      className={`flex-1 rounded-md border px-4 py-3 text-sm leading-snug backdrop-blur transition md:mt-4 ${
                        last
                          ? "border-brass-500/60 bg-brass-500/20 text-white"
                          : "border-white/15 bg-navy-700/60 text-stone-100 group-hover:border-brass-500/60"
                      }`}
                    >
                      {e.titre[lang]}
                      {e.futur && <span className="mt-1 block text-[0.7rem] text-brass-500">{t.expo.future}</span>}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* 4 — Visites guidées */}
      <section className="mx-auto grid max-w-[90rem] gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[22rem_1fr] lg:items-center lg:px-10">
        <div>
          <p className="eyebrow text-charcoal">{t.home.toursEyebrow}</p>
          <h2 className="mt-4 font-display text-4xl leading-tight font-semibold">{t.home.toursHeading}</h2>
          <p className="mt-4 text-charcoal/75">{t.home.toursLead}</p>
          <Link
            href={`/${lang}/visites`}
            className="mt-6 inline-flex items-center gap-2 rounded-full border border-navy-900 px-6 py-2.5 text-sm font-semibold hover:bg-navy-900 hover:text-stone-100"
          >
            {t.home.toursCta} <Arrow />
          </Link>
        </div>
        <ul className="grid gap-4 xl:grid-cols-3">
          {visites.map((v) => (
            <li key={v.slug}>
              <TourCard visite={v} lang={lang} labels={{ min: t.visites.min, steps: t.visites.steps, start: t.visites.start }} />
            </li>
          ))}
        </ul>
      </section>

      {/* 5 — Les plus visitées (Supabase) */}
      <section className="border-t border-stone-200 bg-stone-200/40" aria-labelledby="top-title">
        <div className="mx-auto max-w-[90rem] px-4 py-16 sm:px-6 lg:px-10">
          <h2 id="top-title" className="font-display text-4xl font-semibold">
            {t.home.topTitle}
          </h2>
          <p className="mt-2 text-sm text-grey-500">{t.home.fadingHint}</p>
          <Suspense fallback={<div className="mt-8 h-72 animate-pulse rounded-lg bg-stone-200" />}>
            <TopVisited lang={lang} t={t} salles={salles} exhibits={exhibits} />
          </Suspense>
        </div>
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
      {!topExhibits.length && <p className="mt-2 text-charcoal/75">{t.home.topEmpty}</p>}
      <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {featured.map((e) => (
          <li key={e.id}>
            <ExhibitCard exhibit={e} salle={salleBySlug.get(e.salle)} lang={lang} t={t} />
          </li>
        ))}
      </ul>
    </>
  );
}

const ico = { viewBox: "0 0 24 24", className: "h-7 w-7", fill: "none", stroke: "currentColor", strokeWidth: 1.4, "aria-hidden": true } as const;
function IconHall() {
  return (
    <svg {...ico}>
      <path d="M3 9l9-5 9 5M5 9v9M9.5 9v9M14.5 9v9M19 9v9M3 20h18" />
    </svg>
  );
}
function IconLayers() {
  return (
    <svg {...ico}>
      <path d="M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5M3 17.5l9 5 9-5" />
    </svg>
  );
}
function IconCalendar() {
  return (
    <svg {...ico}>
      <rect x="3.5" y="5" width="17" height="15" rx="1.5" />
      <path d="M3.5 10h17M8 3v4M16 3v4M8 14h2M12 14h2M16 14h0M8 17h2M12 17h2" />
    </svg>
  );
}
