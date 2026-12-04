"use client";

import { useEffect, useRef, useState } from "react";
import type { CharacterId } from "@/data/escape";

// Cavalier de la carte : le personnage choisi sur un petit cheval, en SVG pur.
// Relief obtenu par dégradés (lumière en haut à gauche) et ombre portée au sol.
// Le galop (pattes, rebond) ne joue que pendant le déplacement, et jamais si
// l'utilisateur préfère réduire les animations. Ne capte aucun clic.

const GALLOP_MS = 900;

const LOOK: Record<CharacterId, { cloak: [string, string]; skin: string; hair: string; head: "crown" | "helmet" }> = {
  elissa: { cloak: ["#b07ae8", "#5b2a8c"], skin: "#e9b48a", hair: "#3b2416", head: "crown" },
  hannibal: { cloak: ["#e2553f", "#7a1c12"], skin: "#c98d62", hair: "#2a1a10", head: "helmet" },
};

export function HorseRider({ character, x, y, scale = 1 }: { character: CharacterId; x: number; y: number; scale?: number }) {
  const look = LOOK[character];
  const id = `rider-${character}`;
  const prev = useRef<{ x: number; y: number } | null>(null);
  const [moving, setMoving] = useState(false);
  const [facingLeft, setFacingLeft] = useState(false);

  useEffect(() => {
    const p = prev.current;
    prev.current = { x, y };
    // Premier rendu (ou rechargement) : le cavalier apparaît directement sur l'étape, sans galop.
    if (!p || (p.x === x && p.y === y)) return;
    // Mises à jour d'état différées d'un tick : on réagit au changement de position venant du parent.
    const start = window.setTimeout(() => {
      setFacingLeft(x < p.x - 0.5);
      setMoving(true);
    }, 0);
    const stop = window.setTimeout(() => setMoving(false), GALLOP_MS);
    return () => {
      window.clearTimeout(start);
      window.clearTimeout(stop);
    };
  }, [x, y]);

  return (
    <g
      className="horse-rider"
      data-moving={moving || undefined}
      aria-hidden="true"
      pointerEvents="none"
      style={{ transform: `translate(${x}px, ${y}px)` }}
    >
      <style>{`
        .horse-rider { pointer-events: none; }
        @media (prefers-reduced-motion: no-preference) {
          .horse-rider { transition: transform ${GALLOP_MS}ms cubic-bezier(.45,.05,.35,1); }
          .horse-rider[data-moving] .hr-body { animation: hr-bob .3s ease-in-out infinite; }
          .horse-rider[data-moving] .hr-leg-f { animation: hr-leg .3s ease-in-out infinite; }
          .horse-rider[data-moving] .hr-leg-b { animation: hr-leg .3s ease-in-out infinite reverse; }
        }
        @keyframes hr-bob { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-2.5px) } }
        @keyframes hr-leg { 0%,100% { transform: rotate(-22deg) } 50% { transform: rotate(22deg) } }
        .hr-leg-f, .hr-leg-b { transform-box: fill-box; transform-origin: 50% 0; }
      `}</style>
      <defs>
        <linearGradient id={`${id}-horse`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#c98a4b" />
          <stop offset="0.55" stopColor="#8a5528" />
          <stop offset="1" stopColor="#4e2c12" />
        </linearGradient>
        <linearGradient id={`${id}-cloak`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={look.cloak[0]} />
          <stop offset="1" stopColor={look.cloak[1]} />
        </linearGradient>
        <radialGradient id={`${id}-skin`} cx="0.35" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#fff3e6" stopOpacity=".9" />
          <stop offset="0.35" stopColor={look.skin} />
          <stop offset="1" stopColor="#7a4a2c" />
        </radialGradient>
        <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff1a8" />
          <stop offset="0.5" stopColor="#f6c945" />
          <stop offset="1" stopColor="#a8780f" />
        </linearGradient>
        <radialGradient id={`${id}-shadow`}>
          <stop offset="0" stopColor="#000" stopOpacity=".55" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Ombre au sol, centrée sur l'étape */}
      <ellipse cx="0" cy="0" rx={13 * scale} ry={4 * scale} fill={`url(#${id}-shadow)`} />

      {/* Le cavalier se tient juste au-dessus du point de l'étape, sans le couvrir */}
      <g transform={`translate(0 -7) scale(${facingLeft ? -scale : scale} ${scale})`}>
        <g className="hr-body">
          {/* Pattes (arrière puis avant) */}
          <g fill={`url(#${id}-horse)`} stroke="#2b170a" strokeWidth=".6">
            <rect className="hr-leg-b" x="-10" y="-9" width="3" height="9" rx="1.4" />
            <rect className="hr-leg-f" x="-6.5" y="-9" width="3" height="9" rx="1.4" />
            <rect className="hr-leg-b" x="4" y="-9" width="3" height="9" rx="1.4" />
            <rect className="hr-leg-f" x="7.5" y="-9" width="3" height="9" rx="1.4" />
          </g>
          {/* Queue */}
          <path d="M-12 -15 q-6 2 -5 10 q2 -5 6 -7z" fill="#2b170a" />
          {/* Corps */}
          <ellipse cx="0" cy="-13" rx="13" ry="6.5" fill={`url(#${id}-horse)`} stroke="#2b170a" strokeWidth=".7" />
          <ellipse cx="-3" cy="-16" rx="7" ry="2" fill="#fff" opacity=".18" />
          {/* Encolure et tête */}
          <path d="M8 -16 L14 -26 L19 -24 L20 -20 L15 -18 L12 -11z" fill={`url(#${id}-horse)`} stroke="#2b170a" strokeWidth=".7" strokeLinejoin="round" />
          <path d="M13 -27 l1.5 -3 l1 3.2z" fill="#4e2c12" />
          <circle cx="16.3" cy="-23.6" r=".8" fill="#111" />
          <path d="M9 -18 L13 -26.5 L11.5 -26 L8 -19z" fill="#2b170a" />
          {/* Selle dorée */}
          <path d="M-5 -19 h9 v3 h-9z" fill={`url(#${id}-gold)`} />

          {/* Cavalier */}
          <path d="M-5 -18 L-1 -30 L4 -30 L6 -18z" fill={`url(#${id}-cloak)`} stroke="#1a0d2b" strokeWidth=".5" />
          <path d="M-1 -29 q-6 6 -8 11 l4 -1z" fill={look.cloak[1]} />
          <path d="M2 -21 L2 -14 L4 -13 L4.5 -21z" fill={look.cloak[1]} />
          <path d="M4 -27 L9 -22" stroke={look.skin} strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="1.5" cy="-33.5" r="4" fill={`url(#${id}-skin)`} stroke="#5c341c" strokeWidth=".4" />
          {look.head === "crown" ? (
            <>
              <path d="M-2.5 -34 q-1 6 1.5 9 l1 -8z" fill={look.hair} />
              <path d="M-2 -37 l1 -3 l1.6 2 l1 -3 l1.4 3 l1.6 -2 l.6 3z" fill={`url(#${id}-gold)`} />
            </>
          ) : (
            <>
              <path d="M-2.6 -34.5 a4.2 4.2 0 0 1 8.3 0z" fill={`url(#${id}-gold)`} stroke="#6b4a08" strokeWidth=".4" />
              <path d="M1.5 -38.5 q-3 -4 -7 -2 q3 0 5 3z" fill="#c22d1f" />
              <path d="M0 -31 q1.5 2.2 3.5 0" stroke={look.hair} strokeWidth="1.2" fill="none" />
            </>
          )}
        </g>
      </g>
    </g>
  );
}
