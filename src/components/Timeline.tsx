"use client";

import Link from "next/link";
import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import type { Locale } from "@/data/museum";

export type TimelineItem = {
  id: string;
  annee: number;
  titre: string;
  resume: string;
  salle: string;
  futur: boolean;
};
export type TimelineSalle = { slug: string; nom: string; couleur: string; icone: string };

const START = 2006;
const END = 2046;

export function Timeline({
  items,
  salles,
  lang,
  labels,
}: {
  items: TimelineItem[];
  salles: TimelineSalle[];
  lang: Locale;
  labels: { allHalls: string; now: string; future: string; real: string };
}) {
  const [salle, setSalle] = useState<string | null>(null);
  const refs = useRef<Map<string, HTMLAnchorElement>>(new Map());
  const bySlug = useMemo(() => new Map(salles.map((s) => [s.slug, s])), [salles]);
  const visible = items.filter((i) => !salle || i.salle === salle);
  const rtl = lang === "ar";

  const focusAt = (index: number) => {
    const item = visible[Math.max(0, Math.min(visible.length - 1, index))];
    const el = item && refs.current.get(item.id);
    if (el) {
      el.focus();
      el.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  };

  const onKey = (e: KeyboardEvent, index: number) => {
    const fwd = rtl ? "ArrowLeft" : "ArrowRight";
    const back = rtl ? "ArrowRight" : "ArrowLeft";
    const target =
      e.key === fwd ? index + 1 : e.key === back ? index - 1 : e.key === "Home" ? 0 : e.key === "End" ? visible.length - 1 : null;
    if (target === null) return;
    e.preventDefault();
    focusAt(target);
  };

  const pct = (year: number) => ((year - START) / (END - START)) * 100;

  return (
    <div>
      {/* Filtres */}
      <div role="group" aria-label={labels.allHalls} className="flex flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={salle === null}
          onClick={() => setSalle(null)}
          className={`rounded-full border px-4 py-2 text-sm font-semibold ${salle === null ? "border-lune bg-lune text-nuit" : "border-white/15 hover:border-lune"}`}
        >
          {labels.allHalls}
        </button>
        {salles.map((s) => (
          <button
            key={s.slug}
            type="button"
            aria-pressed={salle === s.slug}
            onClick={() => setSalle(s.slug)}
            className="rounded-full border px-4 py-2 text-sm font-semibold"
            style={
              salle === s.slug
                ? { backgroundColor: s.couleur, borderColor: s.couleur, color: "#0b1630" }
                : { borderColor: `${s.couleur}66` }
            }
          >
            <span aria-hidden="true">{s.icone} </span>
            {s.nom}
          </button>
        ))}
      </div>

      {/* Règle des années (vue d'ensemble) */}
      <div className="relative mt-10 h-16" aria-hidden="true" dir="ltr">
        <div className="absolute inset-x-0 top-7 h-1 rounded-full bg-gradient-to-r from-sidi via-lune to-carthage" />
        <div className="absolute top-3 h-9 w-0.5 bg-lune" style={{ left: `${pct(2026)}%` }} />
        {visible.map((i) => (
          <button
            key={i.id}
            type="button"
            tabIndex={-1}
            onClick={() => focusAt(visible.indexOf(i))}
            title={`${i.annee} — ${i.titre}`}
            className="absolute top-5 h-5 w-5 -translate-x-1/2 rounded-full border-2 border-nuit transition hover:scale-150"
            style={{ left: `${pct(i.annee)}%`, backgroundColor: bySlug.get(i.salle)?.couleur }}
          />
        ))}
        {[2006, 2016, 2026, 2036, 2046].map((y) => (
          <span
            key={y}
            className="absolute top-12 -translate-x-1/2 text-xs text-brume tabular-nums"
            style={{ left: `${pct(y)}%` }}
          >
            {y}
          </span>
        ))}
      </div>

      {/* Frise détaillée */}
      <ol className="mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-6" aria-label="Frise">
        {visible.map((i, index) => {
          const s = bySlug.get(i.salle);
          const showNow = i.futur && (index === 0 || !visible[index - 1].futur);
          return (
            <li key={i.id} className="flex shrink-0 snap-center gap-5">
              {showNow && (
                <div className="flex w-24 flex-col items-center justify-center text-center" aria-label={labels.now}>
                  <span className="h-full w-0.5 bg-lune" aria-hidden="true" />
                  <span className="my-2 rounded-full bg-lune px-3 py-1 text-xs font-bold text-nuit">{labels.now}</span>
                  <span className="h-full w-0.5 bg-lune" aria-hidden="true" />
                </div>
              )}
              <Link
                ref={(el) => {
                  if (el) refs.current.set(i.id, el);
                  else refs.current.delete(i.id);
                }}
                href={`/${lang}/expo/${i.id}`}
                onKeyDown={(e) => onKey(e, index)}
                className={`flex w-72 flex-col gap-3 rounded-3xl border bg-nuit-2 p-5 transition hover:-translate-y-1 hover:border-lune ${i.futur ? "border-dashed border-carthage/60" : "border-white/10"}`}
              >
                <span className="flex items-center justify-between">
                  <span className="font-display text-4xl font-bold tabular-nums" style={{ color: s?.couleur }}>
                    {i.annee}
                  </span>
                  <span className="text-2xl" aria-hidden="true">
                    {s?.icone}
                  </span>
                </span>
                <span className="font-display text-lg leading-snug font-bold">{i.titre}</span>
                <span className="text-sm text-brume">{i.resume}</span>
                <span className="mt-auto text-xs font-semibold" style={{ color: s?.couleur }}>
                  {s?.nom} · {i.futur ? labels.future : labels.real}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
