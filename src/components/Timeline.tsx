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
  image: string | null;
};
export type TimelineSalle = { slug: string; nom: string };
type Kind = "all" | "real" | "future";

const START = 2006;
const END = 2046;
const NOW = 2026;

/**
 * Frise chronologique : règle des décennies + panneau de l'évènement sélectionné.
 * Clavier : ← → (inversés en arabe), Début, Fin. Sur mobile, liste verticale.
 */
export function Timeline({
  items,
  salles,
  lang,
  labels,
}: {
  items: TimelineItem[];
  salles: TimelineSalle[];
  lang: Locale;
  labels: {
    allHalls: string;
    now: string;
    future: string;
    real: string;
    filterAll: string;
    filterReal: string;
    filterFuture: string;
    filterKind: string;
    filterHall: string;
    empty: string;
    open: string;
  };
}) {
  const [kind, setKind] = useState<Kind>("all");
  const [salle, setSalle] = useState<string | null>(null);
  const [selected, setSelected] = useState<string>(items[0]?.id ?? "");
  const refs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const bySlug = useMemo(() => new Map(salles.map((s) => [s.slug, s])), [salles]);
  const visible = items.filter(
    (i) => (!salle || i.salle === salle) && (kind === "all" || (kind === "future") === i.futur),
  );
  const current = visible.find((i) => i.id === selected) ?? visible[0];
  const rtl = lang === "ar";
  const pct = (year: number) => ((year - START) / (END - START)) * 100;

  const select = (index: number) => {
    const item = visible[Math.max(0, Math.min(visible.length - 1, index))];
    if (!item) return;
    setSelected(item.id);
    refs.current.get(item.id)?.focus();
  };

  const onKey = (e: KeyboardEvent, index: number) => {
    const fwd = rtl ? "ArrowLeft" : "ArrowRight";
    const back = rtl ? "ArrowRight" : "ArrowLeft";
    const target =
      e.key === fwd || e.key === "ArrowDown"
        ? index + 1
        : e.key === back || e.key === "ArrowUp"
          ? index - 1
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? visible.length - 1
              : null;
    if (target === null) return;
    e.preventDefault();
    select(target);
  };

  const chip = (active: boolean) =>
    `rounded-full border px-4 py-1.5 text-sm transition ${
      active ? "border-navy-900 bg-navy-900 text-stone-100" : "border-sand-400 hover:border-navy-900"
    }`;

  return (
    <div>
      {/* Filtres */}
      <div className="flex flex-col gap-3">
        <div role="group" aria-label={labels.filterKind} className="flex flex-wrap gap-2">
          {(
            [
              ["all", labels.filterAll],
              ["real", labels.filterReal],
              ["future", labels.filterFuture],
            ] as [Kind, string][]
          ).map(([k, label]) => (
            <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className={chip(kind === k)}>
              {label}
            </button>
          ))}
        </div>
        <div role="group" aria-label={labels.filterHall} className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={salle === null} onClick={() => setSalle(null)} className={chip(salle === null)}>
            {labels.allHalls}
          </button>
          {salles.map((s) => (
            <button
              key={s.slug}
              type="button"
              aria-pressed={salle === s.slug}
              onClick={() => setSalle(s.slug)}
              className={chip(salle === s.slug)}
            >
              {s.nom}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="mt-10 rounded-lg border border-dashed border-sand-400 p-10 text-center text-charcoal/75" aria-live="polite">
          {labels.empty}
        </p>
      ) : (
        <>
          {/* Règle (bureau) */}
          <div className="relative mt-12 hidden h-24 md:block" dir="ltr" aria-hidden="true">
            <div className="absolute inset-x-0 top-10 h-px bg-sand-400" />
            <div className="absolute top-10 h-px bg-navy-900" style={{ left: 0, width: `${pct(NOW)}%` }} />
            <div className="absolute top-4 h-12 border-s border-dashed border-brass-500" style={{ left: `${pct(NOW)}%` }}>
              <span className="absolute -top-5 -translate-x-1/2 font-mono text-[0.65rem] whitespace-nowrap text-brass-600">
                {labels.now}
              </span>
            </div>
            {[2006, 2016, 2026, 2036, 2046].map((y) => (
              <span key={y} className="absolute top-14 -translate-x-1/2 font-mono text-sm text-charcoal" style={{ left: `${pct(y)}%` }}>
                {y}
              </span>
            ))}
            {visible.map((i) => (
              <button
                key={i.id}
                type="button"
                tabIndex={-1}
                onClick={() => setSelected(i.id)}
                title={`${i.annee} — ${i.titre}`}
                className={`absolute top-[2.15rem] h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 transition hover:scale-150 ${
                  current?.id === i.id
                    ? "scale-150 border-brass-500 bg-brass-500 ring-4 ring-brass-500/25"
                    : i.futur
                      ? "border-navy-700 bg-stone-100"
                      : "border-navy-900 bg-navy-900"
                }`}
                style={{ left: `${pct(i.annee)}%` }}
              />
            ))}
          </div>

          <div className="mt-8 grid gap-8 md:mt-4 lg:grid-cols-[20rem_1fr]">
            {/* Liste des évènements (navigable au clavier) */}
            <ol
              aria-label={labels.filterAll}
              className="max-h-[34rem] space-y-1 overflow-y-auto border-s border-sand-400 pe-2 md:max-h-[30rem]"
            >
              {visible.map((i, index) => {
                const active = current?.id === i.id;
                return (
                  <li key={i.id} className="relative">
                    <span
                      aria-hidden="true"
                      className={`absolute -start-[0.31rem] top-4 h-2.5 w-2.5 rounded-full ${
                        active ? "bg-brass-500" : i.futur ? "border border-navy-700 bg-stone-100" : "bg-navy-900"
                      }`}
                    />
                    <button
                      ref={(el) => {
                        if (el) refs.current.set(i.id, el);
                        else refs.current.delete(i.id);
                      }}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelected(i.id)}
                      onKeyDown={(e) => onKey(e, index)}
                      className={`ms-4 flex w-[calc(100%-1rem)] items-baseline gap-3 rounded-md px-3 py-2.5 text-start transition ${
                        active ? "bg-navy-900 text-stone-100" : "hover:bg-stone-200"
                      }`}
                    >
                      <span className={`font-mono text-sm ${active ? "text-brass-500" : "text-museum-blue"}`} dir="ltr">
                        {i.annee}
                      </span>
                      <span className="text-sm leading-snug">{i.titre}</span>
                    </button>
                  </li>
                );
              })}
            </ol>

            {/* Panneau de l'évènement sélectionné */}
            {current && (
              <article aria-live="polite" className="grid overflow-hidden rounded-lg border border-stone-200 bg-white md:grid-cols-2">
                <div className="aspect-[4/3] bg-stone-200 md:aspect-auto">
                  {current.image && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={current.image} alt="" className="h-full w-full object-cover" />
                  )}
                </div>
                <div className="flex flex-col gap-3 p-6 md:p-8">
                  <p className="font-mono text-4xl text-museum-blue" dir="ltr">
                    {current.annee}
                  </p>
                  <p
                    className={`w-fit rounded-full px-2.5 py-1 text-xs font-semibold ${
                      current.futur ? "bg-navy-700 text-stone-100" : "bg-[#dfe9e1] text-[#2f5a3d]"
                    }`}
                  >
                    {current.futur ? labels.future : labels.real}
                  </p>
                  <h2 className="font-display text-3xl leading-tight font-semibold">{current.titre}</h2>
                  <p className="leading-relaxed text-charcoal/75">{current.resume}</p>
                  <p className="text-sm text-grey-500">{bySlug.get(current.salle)?.nom}</p>
                  <Link
                    href={`/${lang}/expo/${current.id}`}
                    className="mt-auto inline-flex w-fit items-center gap-2 rounded-full bg-navy-900 px-5 py-2.5 text-sm font-semibold text-stone-100 hover:bg-navy-700"
                  >
                    {labels.open}
                    <span aria-hidden="true" className="rtl:-scale-x-100">→</span>
                  </Link>
                </div>
              </article>
            )}
          </div>
        </>
      )}
    </div>
  );
}
