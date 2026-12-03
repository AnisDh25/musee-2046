import Link from "next/link";
import type { Exhibit, Locale, Salle } from "@/data/museum";
import type { Dict } from "@/i18n/dict";
import { FadingMemory } from "./FadingMemory";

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
  return (
    <FadingMemory id={exhibit.id} className="h-full rounded-3xl">
      <Link
        href={`/${lang}/expo/${exhibit.id}`}
        className="group flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-nuit-2 transition hover:-translate-y-1 hover:border-lune/60"
      >
        <div
          className="bg-zellige relative flex h-32 items-end justify-between p-5"
          style={{ backgroundColor: `${salle?.couleur ?? "#f6c945"}22` }}
        >
          <span
            className="font-display text-5xl font-bold tabular-nums"
            style={{ color: salle?.couleur ?? "#f6c945" }}
          >
            {exhibit.annee}
          </span>
          <span className="text-3xl" aria-hidden="true">
            {salle?.icone}
          </span>
        </div>
        <div className="flex flex-1 flex-col gap-3 p-5">
          <div className="flex flex-wrap gap-2 text-xs">
            <span
              className={`rounded-full px-2.5 py-1 font-semibold ${exhibit.futur ? "bg-carthage/25 text-pink-200" : "bg-sidi/20 text-sky-200"}`}
            >
              {exhibit.futur ? t.expo.future : t.expo.real}
            </span>
            <span className="rounded-full bg-white/5 px-2.5 py-1 text-brume">
              {exhibit.type === "permanente" ? t.salle.permanente : t.salle.ephemere}
            </span>
          </div>
          <h3 className="font-display text-xl leading-snug font-bold group-hover:text-lune">
            {exhibit.titre[lang]}
          </h3>
          <p className="text-sm leading-relaxed text-brume">{exhibit.resume[lang]}</p>
        </div>
      </Link>
    </FadingMemory>
  );
}
