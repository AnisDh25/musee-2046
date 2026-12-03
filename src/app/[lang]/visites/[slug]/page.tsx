import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import type { Locale, Visite } from "@/data/museum";
import type { Metadata } from "next";
import { getDict, isLocale, locales } from "@/i18n/dict";
import { getExhibits, getSalles, getVisite, getVisites } from "@/lib/museum";
import { ReadAloud } from "@/components/ReadAloud";
import { ClassificationBadge } from "@/components/ClassificationBadge";
import { Arrow } from "@/components/Arrow";
import { imageFor } from "@/data/images";

export async function generateStaticParams() {
  const visites = await getVisites();
  return locales.flatMap((lang) => visites.map((v) => ({ lang, slug: v.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/visites/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const v = await getVisite(slug);
  return v ? { title: v.titre[lang] } : {};
}

export default async function VisitePage({ params, searchParams }: PageProps<"/[lang]/visites/[slug]">) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const visite = await getVisite(slug);
  if (!visite) notFound();

  return (
    <Suspense fallback={<div className="dark-zone h-[70vh] animate-pulse" />}>
      <Step lang={lang} visite={visite} searchParams={searchParams} />
    </Suspense>
  );
}

async function Step({
  lang,
  visite,
  searchParams,
}: {
  lang: Locale;
  visite: Visite;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const t = getDict(lang);
  const [exhibits, salles] = await Promise.all([getExhibits(), getSalles()]);
  const steps = visite.etapes.map((id) => exhibits.find((e) => e.id === id)).filter((e) => e !== undefined);
  if (!steps.length) notFound();

  const raw = Number((await searchParams).etape ?? 1);
  const n = Number.isInteger(raw) ? Math.min(Math.max(raw, 1), steps.length) : 1;
  const e = steps[n - 1];
  const salle = salles.find((s) => s.slug === e.salle);
  const base = `/${lang}/visites/${visite.slug}`;
  const img = imageFor(e.id);
  const last = n === steps.length;

  return (
    <div className="dark-zone min-h-[80vh]">
      {/* Barre de visite : quitter + progression */}
      <div className="border-b border-white/10">
        <div className="mx-auto flex max-w-[90rem] flex-wrap items-center gap-x-8 gap-y-3 px-4 py-4 sm:px-6 lg:px-10">
          <Link href={`/${lang}/visites`} className="inline-flex items-center gap-2 text-sm text-stone-200 hover:text-white">
            <Arrow back /> {t.visites.quit}
          </Link>
          <p className="font-display text-lg text-white">{visite.titre[lang]}</p>
          <div className="flex min-w-48 flex-1 items-center gap-4">
            <ol className="flex flex-1 gap-1.5" aria-label={t.visites.title}>
              {steps.map((s, i) => (
                <li key={s.id} className="flex-1">
                  <Link
                    href={`${base}?etape=${i + 1}`}
                    aria-current={i + 1 === n ? "step" : undefined}
                    aria-label={`${t.visites.step} ${i + 1} : ${s.titre[lang]}`}
                    className={`block h-1 rounded-full ${i + 1 <= n ? "bg-brass-500" : "bg-white/20 hover:bg-white/40"}`}
                  />
                </li>
              ))}
            </ol>
            <p className="font-mono text-sm whitespace-nowrap text-stone-200" aria-live="polite">
              {t.visites.step} {n} / {steps.length}
            </p>
          </div>
        </div>
      </div>

      <section className="mx-auto grid max-w-[90rem] gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-center lg:px-10 lg:py-14">
        <figure className="overflow-hidden rounded-lg bg-navy-700">
          {img && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={img} alt={e.titre[lang]} fetchPriority="high" className="aspect-[3/2] w-full object-cover" />
          )}
        </figure>
        <div>
          <ClassificationBadge futur={e.futur} labels={t.expo} />
          <h1 className="mt-4 font-display text-4xl leading-tight font-semibold text-white sm:text-5xl">{e.titre[lang]}</h1>
          <p className="mt-2 font-mono text-brass-500">
            <span dir="ltr">{e.annee}</span> · {salle?.nom[lang]}
          </p>
          <p className="mt-6 text-lg leading-relaxed text-stone-100">{e.histoire[lang]}</p>
          <p className="mt-5 border-s-2 border-brass-500 ps-4 text-stone-200">
            <strong className="text-white">{t.expo.impact} — </strong>
            {e.impact[lang]}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <ReadAloud
              text={`${e.titre[lang]}. ${e.histoire[lang]} ${e.impact[lang]}`}
              lang={lang}
              labels={{ listen: t.expo.listen, stop: t.expo.stop }}
              className="inline-flex items-center gap-3 rounded-full border border-white/40 py-2 ps-2 pe-5 text-sm font-semibold text-white hover:bg-white/10"
            />
            <Link href={`/${lang}/expo/${e.id}`} className="text-sm text-stone-200 underline-offset-4 hover:text-white hover:underline">
              {t.expo.story}
            </Link>
          </div>
        </div>
      </section>

      <nav aria-label={t.visites.title} className="mx-auto flex max-w-[90rem] items-center justify-between gap-4 px-4 pb-14 sm:px-6 lg:px-10">
        {n > 1 ? (
          <Link
            href={`${base}?etape=${n - 1}`}
            className="inline-flex items-center gap-2 rounded-full border border-white/40 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10"
          >
            <Arrow back /> {t.expo.prev}
          </Link>
        ) : (
          <span />
        )}
        {last ? (
          <div className="flex flex-wrap items-center justify-end gap-4">
            <p className="text-sm text-brass-500">{t.visites.done}</p>
            <Link href={`/${lang}/visites`} className="rounded-full bg-brass-500 px-6 py-3 text-sm font-semibold text-navy-900">
              {t.visites.title}
            </Link>
          </div>
        ) : (
          <Link
            href={`${base}?etape=${n + 1}`}
            className="inline-flex items-center gap-2 rounded-full bg-brass-500 px-6 py-3 text-sm font-semibold text-navy-900 hover:bg-[#c7ad7d]"
          >
            {t.expo.next} <Arrow />
          </Link>
        )}
      </nav>
    </div>
  );
}
