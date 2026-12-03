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
        className="flex h-10 items-center gap-2 rounded-full border border-white/15 px-3 text-sm hover:border-lune"
      >
        <span aria-hidden="true">♿</span>
        <span className="hidden sm:inline">{t.title}</span>
      </button>
      {open && (
        <div
          id="a11y-panel"
          role="group"
          aria-label={t.title}
          className="absolute end-0 top-12 z-50 w-64 rounded-2xl border border-white/15 bg-nuit-2 p-4 shadow-2xl"
        >
          <p className="mb-3 font-display text-lg font-bold text-lune">{t.title}</p>
          <ul className="space-y-2">
            {OPTIONS.map((o) => (
              <li key={o}>
                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg px-2 py-2 hover:bg-white/5">
                  <span>{t[o]}</span>
                  <input
                    type="checkbox"
                    role="switch"
                    checked={active.includes(o)}
                    onChange={() => toggle(o)}
                    className="h-5 w-5 accent-lune"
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
