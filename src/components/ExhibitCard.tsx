import Link from "next/link";
import type { Exhibit, Locale, Salle } from "@/data/museum";
import type { Dict } from "@/i18n/dict";
import { FadingMemory } from "./FadingMemory";
import { ClassificationBadge } from "./ClassificationBadge";
import { imageFor } from "@/data/images";

/** Carte d'exposition : photo 4:3, année en mono, titre serif. */
export function ExhibitCard({
  exhibit,
  salle,
  lang,
  t,
}: {
  exhibit: Exhibit;
  salle?: Salle;
  lang: Locale;
  t: Dict;
}) {
  const img = imageFor(exhibit.id);
  return (
    <FadingMemory id={exhibit.id} className="h-full rounded-lg">
      <Link
        href={`/${lang}/expo/${exhibit.id}`}
        className="group flex h-full flex-col overflow-hidden rounded-lg border border-stone-200 bg-white transition-shadow hover:shadow-[0_18px_40px_-24px_rgba(16,29,42,0.45)]"
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-stone-200">
          {img && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={img}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            />
          )}
          <span className="absolute start-3 top-3">
            <ClassificationBadge futur={exhibit.futur} labels={t.expo} />
          </span>
        </div>
        <div className="flex flex-1 flex-col gap-2 p-5">
          <p className="flex items-center justify-between font-mono text-xs text-grey-500">
            <span dir="ltr">{exhibit.annee}</span>
            <span>{exhibit.type === "permanente" ? t.salle.permanente : t.salle.ephemere}</span>
          </p>
          <h3 className="font-display text-2xl leading-tight font-semibold text-charcoal group-hover:text-museum-blue">
            {exhibit.titre[lang]}
          </h3>
          <p className="line-clamp-3 text-sm leading-relaxed text-charcoal/70">{exhibit.resume[lang]}</p>
          {salle && <p className="mt-auto pt-2 text-xs text-grey-500">{salle.nom[lang]}</p>}
        </div>
      </Link>
    </FadingMemory>
  );
}
