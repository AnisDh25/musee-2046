import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import type { Locale } from "@/data/museum";
import type { Metadata } from "next";
import { getDict, isLocale, locales } from "@/i18n/dict";
import { getExhibits, getSalles, getVisite, getVisites } from "@/lib/museum";
import { PageHeader } from "@/components/PageHeader";
import { ReadAloud } from "@/components/ReadAloud";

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

export default async function VisitePage({
  params,
  searchParams,
}: PageProps<"/[lang]/visites/[slug]">) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const visite = await getVisite(slug);
  if (!visite) notFound();

  return (
    <>
      <PageHeader title={visite.titre[lang]} lead={visite.description[lang]} />
      <Suspense fallback={<div className="mx-auto mt-12 h-96 max-w-4xl animate-pulse rounded-3xl bg-nuit-2" />}>
        <Step lang={lang} slug={slug} etapes={visite.etapes} searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Step({
  lang,
  slug,
  etapes,
  searchParams,
}: {
  lang: Locale;
  slug: string;
  etapes: string[];
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const t = getDict(lang);
  const [exhibits, salles] = await Promise.all([getExhibits(), getSalles()]);
  const steps = etapes.map((id) => exhibits.find((e) => e.id === id)).filter((e) => e !== undefined);
  if (!steps.length) notFound();

  const raw = Number((await searchParams).etape ?? 1);
  const n = Number.isInteger(raw) ? Math.min(Math.max(raw, 1), steps.length) : 1;
  const e = steps[n - 1];
  const salle = salles.find((s) => s.slug === e.salle);
  const base = `/${lang}/visites/${slug}`;

  return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        {/* Progression */}
        <p className="text-sm text-brume" aria-live="polite">
          {t.visites.step} {n} {t.visites.of} {steps.length}
        </p>
        <ol className="mt-3 flex gap-2" aria-label={t.visites.title}>
          {steps.map((s, i) => (
            <li key={s.id} className="flex-1">
              <Link
                href={`${base}?etape=${i + 1}`}
                aria-current={i + 1 === n ? "step" : undefined}
                aria-label={`${t.visites.step} ${i + 1} : ${s.titre[lang]}`}
                className={`block h-2 rounded-full ${i + 1 <= n ? "bg-lune" : "bg-white/15"}`}
              />
            </li>
          ))}
        </ol>

        <section
          className="bg-zellige mt-8 rounded-3xl border border-white/10 p-8"
          style={{ backgroundColor: `${salle?.couleur ?? "#f6c945"}1f` }}
        >
          <p className="text-sm text-brume">
            {salle?.icone} {salle?.nom[lang]}
          </p>
          <p className="font-display text-6xl font-bold tabular-nums" style={{ color: salle?.couleur }}>
            {e.annee}
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold">{e.titre[lang]}</h2>
          <p className="mt-4 text-lg leading-relaxed">{e.histoire[lang]}</p>
          <p className="mt-4 rounded-2xl bg-nuit/60 p-4 text-brume">
            <strong className="text-lune">{t.expo.impact} : </strong>
            {e.impact[lang]}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ReadAloud
              text={`${e.titre[lang]}. ${e.histoire[lang]} ${e.impact[lang]}`}
              lang={lang}
              labels={{ listen: t.expo.listen, stop: t.expo.stop }}
            />
            <Link
              href={`/${lang}/expo/${e.id}`}
              className="rounded-full border border-white/20 px-5 py-2.5 font-semibold hover:border-lune"
            >
              {t.expo.story}
            </Link>
          </div>
        </section>

        <nav aria-label={t.visites.title} className="mt-8 flex justify-between">
          {n > 1 ? (
            <Link href={`${base}?etape=${n - 1}`} className="rounded-full border border-white/20 px-5 py-2.5 hover:border-lune">
              <span aria-hidden="true" className="inline-block rtl:rotate-180">←</span> {t.expo.prev}
            </Link>
          ) : (
            <span />
          )}
          {n < steps.length ? (
            <Link href={`${base}?etape=${n + 1}`} className="rounded-full bg-lune px-5 py-2.5 font-bold text-nuit">
              {t.expo.next} <span aria-hidden="true" className="inline-block rtl:rotate-180">→</span>
            </Link>
          ) : (
            <Link href={`/${lang}/visites`} className="rounded-full bg-lune px-5 py-2.5 font-bold text-nuit">
              {t.visites.title}
            </Link>
          )}
        </nav>
      </div>
  );
}
