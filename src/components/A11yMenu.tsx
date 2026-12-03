"use client";

import { useEffect, useRef, useState } from "react";
import type { Dict } from "@/i18n/dict";

const OPTIONS = ["contrast", "large", "readable", "motion"] as const;
type Opt = (typeof OPTIONS)[number];
const KEY = "musee2046-a11y";

function load(): Opt[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function A11yMenu({ t }: { t: Dict["a11y"] }) {
  const [open, setOpen] = useState(false);
  // Le panneau est fermé au premier rendu : lire le stockage ici ne crée pas d'écart d'hydratation.
  const [active, setActive] = useState<Opt[]>(() => (typeof window === "undefined" ? [] : load()));
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    OPTIONS.forEach((o) => root.classList.toggle(`a11y-${o}`, active.includes(o)));
    try {
      localStorage.setItem(KEY, JSON.stringify(active));
    } catch {}
  }, [active]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  const toggle = (o: Opt) =>
    setActive((a) => (a.includes(o) ? a.filter((x) => x !== o) : [...a, o]));

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="a11y-panel"
        onClick={() => setOpen((v) => !v)}
        aria-label={t.title}
        className="grid h-10 w-10 place-items-center rounded-full text-stone-100 hover:bg-white/10"
      >
        <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="12" cy="12" r="10" />
          <circle cx="12" cy="7" r="1.4" fill="currentColor" stroke="none" />
          <path d="M7 10l5 1 5-1M12 11v4l-2.5 4M12 15l2.5 4" />
        </svg>
      </button>
      {open && (
        <div
          id="a11y-panel"
          role="group"
          aria-label={t.title}
          className="absolute end-0 top-12 z-50 w-64 rounded-xl border border-stone-200 bg-stone-100 p-4 text-charcoal shadow-2xl"
        >
          <p className="mb-3 font-display text-xl font-semibold">{t.title}</p>
          <ul className="space-y-2">
            {OPTIONS.map((o) => (
              <li key={o}>
                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg px-2 py-2 hover:bg-stone-200">
                  <span>{t[o]}</span>
                  <input
                    type="checkbox"
                    role="switch"
                    checked={active.includes(o)}
                    onChange={() => toggle(o)}
                    className="h-5 w-5 accent-museum-blue"
                  />
                </label>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
