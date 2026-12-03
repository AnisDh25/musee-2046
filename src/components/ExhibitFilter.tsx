"use client";

import { useState, type ReactNode } from "react";

type Filter = "all" | "permanente" | "ephemere";

/** Filtre client : reçoit les cartes déjà rendues côté serveur, avec leur type. */
export function ExhibitFilter({
  items,
  labels,
}: {
  items: { id: string; type: "permanente" | "ephemere"; node: ReactNode }[];
  labels: { all: string; permanente: string; ephemere: string; filter: string };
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
            className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
              filter === f ? "border-lune bg-lune text-nuit" : "border-white/15 hover:border-lune"
            }`}
          >
            {labels[f]}
          </button>
        ))}
      </div>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-live="polite">
        {visible.map((i) => (
          <li key={i.id}>{i.node}</li>
        ))}
      </ul>
    </>
  );
}
