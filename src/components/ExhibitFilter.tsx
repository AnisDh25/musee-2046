"use client";

import { useState, type ReactNode } from "react";

type Filter = "all" | "permanente" | "ephemere";

/** Filtre client : reçoit les cartes déjà rendues côté serveur, avec leur type. */
export function ExhibitFilter({
  items,
  labels,
}: {
  items: { id: string; type: "permanente" | "ephemere"; node: ReactNode }[];
  labels: { all: string; permanente: string; ephemere: string; filter: string; empty: string; reset: string };
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const visible = items.filter((i) => filter === "all" || i.type === filter);

  return (
    <>
      <div role="group" aria-label={labels.filter} className="mb-8 flex flex-wrap gap-2">
        {(["all", "permanente", "ephemere"] as Filter[]).map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
            className={`rounded-full border px-4 py-1.5 text-sm transition ${
              filter === f
                ? "border-navy-900 bg-navy-900 text-stone-100"
                : "border-sand-400 text-charcoal hover:border-navy-900"
            }`}
          >
            {labels[f]}
            <span className="ms-2 font-mono text-xs opacity-70">
              {f === "all" ? items.length : items.filter((i) => i.type === f).length}
            </span>
          </button>
        ))}
      </div>
      {visible.length ? (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-live="polite">
          {visible.map((i) => (
            <li key={i.id}>{i.node}</li>
          ))}
        </ul>
      ) : (
        <div className="rounded-lg border border-dashed border-sand-400 p-10 text-center" aria-live="polite">
          <p className="text-charcoal/75">{labels.empty}</p>
          <button type="button" onClick={() => setFilter("all")} className="mt-4 text-sm font-semibold text-museum-blue underline">
            {labels.reset}
          </button>
        </div>
      )}
    </>
  );
}
