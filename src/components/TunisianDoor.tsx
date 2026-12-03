"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Dict } from "@/i18n/dict";
import { SidiSeascape } from "@/components/SidiSeascape";

const KEY = "door-seen";
const BLUE = "#1f5fb0";
const BLUE_DARK = "#164a8c";
const STUD = "#14171f";

/* ——— Clous de la porte (coordonnées d'un battant gauche, viewBox 140×500) */
function studs() {
  const pts: [number, number, number][] = [];
  // bordures verticales
  for (let y = 150; y <= 486; y += 16) {
    pts.push([14, y, 3.2], [126, y, 3.2]);
  }
  // rangée du bas et rangée de séparation
  for (let x = 30; x <= 110; x += 16) {
    pts.push([x, 486, 3.2], [x, 230, 2.8]);
  }
  // arc supérieur
  for (let a = 182; a <= 268; a += 7) {
    const r = (a * Math.PI) / 180;
    pts.push([140 + 126 * Math.cos(r), 140 + 126 * Math.sin(r), 3.2]);
  }
  // losanges concentriques (motif central)
  const cx = 70;
  const cy = 360;
  pts.push([cx, cy, 4.5]);
  for (const k of [1, 2, 3]) {
    const d = k * 16;
    for (let i = 0; i < k * 4; i++) {
      const t = i / (k * 4);
      const q = Math.floor(t * 4);
      const f = t * 4 - q;
      const corners = [
        [cx, cy - d],
        [cx + d, cy],
        [cx, cy + d],
        [cx - d, cy],
      ];
      const [x1, y1] = corners[q];
      const [x2, y2] = corners[(q + 1) % 4];
      pts.push([x1 + (x2 - x1) * f, y1 + (y2 - y1) * f, 3]);
    }
  }
  // croissant en clous, dans l'arc
  for (let a = 60; a <= 300; a += 24) {
    const r = (a * Math.PI) / 180;
    pts.push([78 + 22 * Math.cos(r), 175 + 22 * Math.sin(r), 2.6]);
  }
  const r2 = (n: number) => Math.round(n * 100) / 100;
  return pts.map(([x, y, r]) => [r2(x), r2(y), r] as [number, number, number]);
}
const STUDS = studs();

function Leaf({ mirror }: { mirror?: boolean }) {
  return (
    <svg viewBox="0 0 140 500" className="h-full w-full" aria-hidden="true">
      <g transform={mirror ? "translate(140 0) scale(-1 1)" : undefined}>
        <path d="M0 500 V140 A140 140 0 0 1 140 0 V500 Z" fill={BLUE} />
        <path
          d="M8 492 V140 A132 132 0 0 1 132 8 V492 Z"
          fill="none"
          stroke={BLUE_DARK}
          strokeWidth="3"
        />
        <rect x="26" y="250" width="88" height="220" rx="6" fill="none" stroke={BLUE_DARK} strokeWidth="2.5" />
        {STUDS.map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill={STUD} />
        ))}
        {!mirror && (
          <g>
            <circle cx="118" cy="330" r="11" fill="none" stroke={STUD} strokeWidth="4" />
            <circle cx="118" cy="319" r="4" fill={STUD} />
          </g>
        )}
      </g>
    </svg>
  );
}

export function TunisianDoor({ t }: { t: Dict }) {
  const [state, setState] = useState<"closed" | "opening" | "gone">("closed");
  const btn = useRef<HTMLButtonElement>(null);

  const open = useCallback(() => {
    setState((s) => (s === "closed" ? "opening" : s));
    try {
      sessionStorage.setItem(KEY, "1");
    } catch {}
    const html = document.documentElement;
    const reduced =
      html.classList.contains("a11y-motion") || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(
      () => {
        setState("gone");
        document.body.style.overflow = "";
      },
      reduced ? 250 : 1700,
    );
  }, []);

  useEffect(() => {
    if (document.documentElement.classList.contains(KEY)) return;
    document.body.style.overflow = "hidden";
    btn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") open();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  if (state === "gone") return null;

  return (
    <div
      className="door-intro isolate fixed inset-0 z-[60] flex flex-col items-center justify-center gap-5 overflow-hidden bg-nuit px-4 py-6 text-center"
      data-state={state}
      role="dialog"
      aria-modal="true"
      aria-labelledby="door-title"
    >
      <SidiSeascape />
      {/* croissant de lune (petits écrans ; sur grand écran il est dans le paysage) */}
      <span
        aria-hidden="true"
        className="pointer-events-none sm:hidden absolute end-[8%] top-[6%] h-24 w-24 rounded-full shadow-[inset_-22px_10px_0_0_#f6c945] [filter:drop-shadow(0_0_24px_rgba(246,201,69,0.55))] sm:h-32 sm:w-32 sm:shadow-[inset_-30px_14px_0_0_#f6c945]"
      />
      <button
        type="button"
        onClick={open}
        className="absolute end-4 top-4 rounded-full px-3 py-1.5 text-sm text-brume underline-offset-4 hover:text-lune hover:underline"
      >
        {t.door.skip}
      </button>

      <h2 id="door-title" className="door-text font-display text-4xl font-bold text-lune sm:text-6xl" dir="auto">
        {t.door.welcome}
      </h2>
      <p className="door-text max-w-xl text-base text-sable sm:text-lg">{t.door.subtitle}</p>

      {/* La porte */}
      <div className="door-enter">
      <div onClick={open} className="door-frame cursor-pointer relative aspect-[400/560] h-[52vh] max-h-[560px] min-h-[260px]" dir="ltr">
        <svg viewBox="0 0 400 560" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <defs>
            <radialGradient id="door-light" cx="50%" cy="60%" r="60%">
              <stop offset="0%" stopColor="#fff6d6" />
              <stop offset="45%" stopColor="#f6c945" />
              <stop offset="100%" stopColor="#0b1630" />
            </radialGradient>
          </defs>
          {/* mur blanchi à la chaux */}
          <rect x="0" y="0" width="400" height="560" rx="18" fill="#f4f1ea" />
          <rect x="0" y="0" width="400" height="560" rx="18" fill="url(#door-light)" opacity="0.06" />
          {/* encadrement */}
          <path d="M44 560 V200 A156 156 0 0 1 356 200 V560" fill="none" stroke="#e9e3d6" strokeWidth="22" />
          <path d="M52 560 V200 A148 148 0 0 1 348 200 V560" fill="none" stroke={BLUE_DARK} strokeWidth="6" />
          {/* intérieur lumineux (visible quand la porte s'ouvre) */}
          <path d="M60 560 V200 A140 140 0 0 1 340 200 V560 Z" fill="url(#door-light)" />
          {/* bougainvillier */}
          <g>
            {[
              [18, 40, 16],
              [42, 22, 13],
              [30, 66, 12],
              [62, 44, 11],
              [12, 92, 10],
              [70, 18, 9],
              [48, 84, 9],
            ].map(([x, y, r], i) => (
              <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? "#d0559f" : "#b0468c"} />
            ))}
            {[
              [36, 46],
              [58, 66],
              [22, 112],
              [84, 36],
            ].map(([x, y], i) => (
              <ellipse key={i} cx={x} cy={y} rx="8" ry="4" fill="#3f8a4f" transform={`rotate(${30 + i * 25} ${x} ${y})`} />
            ))}
          </g>
        </svg>
        {/* battants */}
        <div className="door-leaf door-leaf-l absolute top-[10.714%] left-[15%] h-[89.286%] w-[35%]">
          <Leaf />
        </div>
        <div className="door-leaf door-leaf-r absolute top-[10.714%] left-[50%] h-[89.286%] w-[35%]">
          <Leaf mirror />
        </div>
      </div>
      </div>

      <button
        ref={btn}
        type="button"
        onClick={open}
        aria-label={`${t.door.push} — ${t.door.label}`}
        className="door-text rounded-full bg-lune px-8 py-3.5 text-lg font-bold text-nuit shadow-lg shadow-lune/30 hover:brightness-110"
      >
        {t.door.push}{" "}
        <span aria-hidden="true" className="inline-block rtl:rotate-180">
          →
        </span>
      </button>
    </div>
  );
}
