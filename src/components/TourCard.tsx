import Link from "next/link";
import type { Locale, Visite } from "@/data/museum";
import { imageFor } from "@/data/images";
import { Arrow } from "./Arrow";

/** 5 minutes par étape : durée calculée à partir des données, jamais saisie à la main. */
export const tourMinutes = (v: Visite) => v.etapes.length * 5;

export function TourCard({
  visite,
  lang,
  labels,
  layout = "row",
}: {
  visite: Visite;
  lang: Locale;
  labels: { min: string; steps: string; start: string };
  layout?: "row" | "column";
}) {
  const img = imageFor(`tour-${visite.slug}`) ?? imageFor(visite.etapes[0]);
  const meta = (
    <p className="flex items-center gap-3 font-mono text-xs text-grey-500">
      <span className="inline-flex items-center gap-1">
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4">
          <circle cx="8" cy="8" r="6.5" />
          <path d="M8 4.5V8l2.5 1.5" />
        </svg>
        {tourMinutes(visite)} {labels.min}
      </span>
      <span aria-hidden="true">·</span>
      <span>
        {visite.etapes.length} {labels.steps}
      </span>
    </p>
  );
  if (layout === "row") {
    return (
      <Link
        href={`/${lang}/visites/${visite.slug}`}
        className="group flex h-full flex-col gap-4 overflow-hidden rounded-lg border border-stone-200 bg-white p-3 transition-shadow sm:flex-row xl:flex-col 2xl:flex-row hover:shadow-[0_18px_40px_-24px_rgba(16,29,42,0.45)]"
      >
        <div className="aspect-[4/3] w-full shrink-0 overflow-hidden rounded bg-stone-200 sm:w-40 xl:w-full 2xl:w-40">
          {img && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={img} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5 px-1 py-1">
          <h3 className="font-display text-xl leading-tight font-semibold">{visite.titre[lang]}</h3>
          <p className="line-clamp-2 text-sm text-charcoal/70">{visite.description[lang]}</p>
          <div className="mt-auto flex items-center justify-between gap-2">
            {meta}
            <span className="grid h-7 w-7 place-items-center rounded-full border border-brass-500 text-brass-600 transition group-hover:bg-brass-500 group-hover:text-navy-900">
              <Arrow className="h-3 w-3" />
            </span>
          </div>
        </div>
      </Link>
    );
  }
  return (
    <Link
      href={`/${lang}/visites/${visite.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-lg border border-stone-200 bg-white transition-shadow hover:shadow-[0_18px_40px_-24px_rgba(16,29,42,0.45)]"
    >
      <div className="aspect-[4/3] overflow-hidden bg-stone-200">
        {img && (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img src={img} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-6">
        <h2 className="font-display text-3xl leading-tight font-semibold">{visite.titre[lang]}</h2>
        {meta}
        <p className="text-charcoal/75">{visite.description[lang]}</p>
        <span className="mt-auto inline-flex w-fit items-center gap-2 rounded-full border border-navy-900 px-5 py-2 text-sm font-semibold transition group-hover:bg-navy-900 group-hover:text-stone-100">
          {labels.start} <Arrow />
        </span>
      </div>
    </Link>
  );
}
