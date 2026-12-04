import Link from "next/link";
import type { Locale, Salle } from "@/data/museum";
import { imageFor } from "@/data/images";
import { FadingMemory } from "./FadingMemory";
import { Arrow } from "./Arrow";

/** Carte de salle : photo portrait 4:5, numéro, nom ; variante « détaillée » avec description et action. */
export function RoomCard({
  salle,
  index,
  count,
  lang,
  labels,
  detailed = false,
}: {
  salle: Salle;
  index: number;
  count: number;
  lang: Locale;
  labels: { count: string; discover: string };
  detailed?: boolean;
}) {
  const img = imageFor(`salle-${salle.slug}`);
  const n = String(index + 1).padStart(2, "0");
  return (
    <FadingMemory id={`salle-${salle.slug}`} className="h-full rounded-lg" minDelay={16000} disableFade={index === 0}>
      <Link
        href={`/${lang}/salles/${salle.slug}`}
        className="group flex h-full flex-col overflow-hidden rounded-lg bg-navy-900 text-stone-100"
      >
        <div className={`relative isolate overflow-hidden ${detailed ? "aspect-[4/5] sm:aspect-[3/4]" : "aspect-[4/5]"}`}>
          {img && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={img}
              alt=""
              loading="lazy"
              className="absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
            />
          )}
          <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-navy-900/95 via-navy-900/25 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-4">
            <span className="block font-mono text-sm text-brass-500" dir="ltr">
              {n}
            </span>
            <span className="mt-1 block font-display text-xl leading-tight font-semibold sm:text-2xl">{salle.nom[lang]}</span>
            {!detailed && (
              <span className="mt-1 block text-xs text-stone-200/80">
                {count} {labels.count}
              </span>
            )}
          </div>
        </div>
        {detailed && (
          <div className="flex flex-1 flex-col gap-3 bg-white p-5 text-charcoal">
            <p className="text-sm leading-relaxed text-charcoal/75">{salle.description[lang]}</p>
            <p className="mt-auto flex items-center justify-between pt-2 text-sm">
              <span className="font-mono text-xs text-grey-500">
                {count} {labels.count}
              </span>
              <span className="inline-flex items-center gap-2 font-semibold text-museum-blue">
                {labels.discover}
                <Arrow className="transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
              </span>
            </p>
          </div>
        )}
      </Link>
    </FadingMemory>
  );
}
