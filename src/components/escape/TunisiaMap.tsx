"use client";

import { stages, type CharacterId, type Stage } from "@/data/escape";
import type { Locale } from "@/data/museum";
import { HorseRider } from "./HorseRider";

// Carte stylisée de la Tunisie (silhouette dessinée par l'équipe à partir de coordonnées approximatives).
// Projection linéaire : x ∝ longitude × cos(34°), y ∝ −latitude. Bizerte en haut, Tataouine en bas.
const LON0 = 7.3;
const LAT0 = 37.5;
const K = 95;
const KX = K * 0.83;
const px = (lon: number) => (lon - LON0) * KX + 6;
const py = (lat: number) => (LAT0 - lat) * K + 6;

const OUTLINE: [number, number][] = [
  [36.95, 8.75], [37.08, 9.05], [37.25, 9.25], [37.33, 9.75], [37.35, 9.86], [37.24, 10.05], [37.18, 10.25],
  [36.98, 10.18], [36.84, 10.3], [36.72, 10.42], [36.7, 10.5], [36.9, 10.85], [37.06, 11.03], [36.85, 11.1],
  [36.57, 10.86], [36.45, 10.74], [36.4, 10.62], [36.03, 10.51], [35.83, 10.64], [35.77, 10.83], [35.5, 11.07],
  [35.23, 11.15], [34.74, 10.77], [34.53, 10.5], [34.29, 10.07], [33.88, 10.1], [33.7, 10.36], [33.66, 10.72],
  [33.5, 11.12], [33.16, 11.56], [32.6, 11.48], [31.98, 10.72], [31.45, 10.25], [30.9, 10.1], [30.23, 9.55],
  [30.9, 9.35], [31.7, 8.75], [32.4, 8.3], [33.2, 7.75], [33.9, 7.5], [34.3, 7.75], [34.85, 8.25], [35.4, 8.3],
  [35.85, 8.35], [36.45, 8.2], [36.95, 8.75],
];
const outlinePath = OUTLINE.map(([la, lo], i) => `${i ? "L" : "M"}${px(lo).toFixed(1)} ${py(la).toFixed(1)}`).join("") + "Z";

// Encart « Grand Tunis » (étapes 20 à 23, très proches)
const INSET = { x: 6, y: 586, w: 128, h: 118, lon0: 9.96, lat0: 36.95, kx: 262, ky: 262 / 0.83 };
const GREATER_TUNIS = [20, 21, 22, 23];
const ix = (lon: number) => INSET.x + 12 + (lon - INSET.lon0) * INSET.kx;
const iy = (lat: number) => INSET.y + 26 + (INSET.lat0 - lat) * INSET.ky;

// Placement du nom de chaque gouvernorat autour de son point (r : droite, l : gauche, t : dessus, b : dessous),
// choisi pour éviter les chevauchements. Les étapes 20 à 23 sont nommées dans l'encart.
const LABEL_SIDE: Record<number, "r" | "l" | "t" | "b"> = {
  1: "r", 2: "r", 3: "l", 4: "l", 5: "b", 6: "l", 7: "r", 8: "r", 9: "r", 10: "r", 11: "t", 12: "l",
  13: "l", 14: "t", 15: "l", 16: "l", 17: "r", 18: "b", 19: "r", 20: "l", 21: "r", 22: "t", 23: "r", 24: "r",
};
/** Les trois grandes énigmes : nom en gras. */
const BOLD_LABELS = [8, 16, 24];

function StageLabel({ stage, x, y, lang, inset }: { stage: Stage; x: number; y: number; lang: Locale; inset?: boolean }) {
  const bold = BOLD_LABELS.includes(stage.id);
  const side = LABEL_SIDE[stage.id];
  const gap = bold ? 17 : inset ? 11 : 12;
  const size = bold ? 12 : inset ? 8.5 : 9;
  const dx = side === "r" ? gap : side === "l" ? -gap : 0;
  const dy = side === "t" ? -gap + 2 : side === "b" ? gap + 6 : size * 0.35;
  return (
    <text
      x={x + dx}
      y={y + dy}
      textAnchor={side === "r" ? "start" : side === "l" ? "end" : "middle"}
      fontSize={size}
      fontWeight={bold ? 800 : 500}
      fill={bold ? "#f6c945" : "#f4ead5"}
      stroke="#0b1630"
      strokeWidth={3}
      strokeLinejoin="round"
      paintOrder="stroke"
      pointerEvents="none"
      aria-hidden="true"
    >
      {stage.governorate[lang]}
    </text>
  );
}

export type StageState = "locked" | "active" | "done";

function star(cx: number, cy: number, r: number) {
  const pts: string[] = [];
  for (let i = 0; i < 16; i++) {
    const rad = i % 2 === 0 ? r : r * 0.5;
    const a = (Math.PI / 8) * i - Math.PI / 2;
    pts.push(`${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + rad * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(" ");
}

function Marker({
  stage,
  x,
  y,
  state,
  selected,
  small,
  onSelect,
}: {
  stage: Stage;
  x: number;
  y: number;
  state: StageState;
  selected: boolean;
  small?: boolean;
  onSelect: (id: number) => void;
}) {
  const big = stage.kind === "enigma";
  const r = small ? 5 : big ? 11 : 7;
  const fill = state === "locked" ? "#b9c2d8" : "#f6c945";
  return (
    <g
      className={`escape-marker ${state === "locked" ? "cursor-not-allowed" : "cursor-pointer"}`}
      onClick={() => state !== "locked" && onSelect(stage.id)}
      opacity={state === "locked" ? 0.45 : 1}
    >
      {state === "active" && <circle cx={x} cy={y} r={r + 4} className="escape-pulse" fill="none" stroke="#f6c945" strokeWidth="2" />}
      {selected && <circle cx={x} cy={y} r={r + 7} fill="none" stroke="#f4ead5" strokeWidth="1.5" strokeDasharray="3 3" />}
      {big ? (
        <polygon points={star(x, y, r + 3)} fill={state === "active" ? "#0b1630" : fill} stroke="#f6c945" strokeWidth="2" />
      ) : (
        <circle cx={x} cy={y} r={r} fill={state === "active" ? "#0b1630" : fill} stroke={fill} strokeWidth="2" />
      )}
      {!small && (
        <text x={x} y={y + 3.5} textAnchor="middle" fontSize={big ? 9 : 8} fontWeight="700" fill={state === "active" ? "#f6c945" : "#0b1630"}>
          {stage.id}
        </text>
      )}
    </g>
  );
}

export function TunisiaMap({
  lang,
  stateOf,
  selected,
  onSelect,
  label,
  insetLabel,
  rider,
}: {
  lang: Locale;
  stateOf: (id: number) => StageState;
  selected: number;
  onSelect: (id: number) => void;
  label: string;
  insetLabel: string;
  /** Cavalier affiché sur l'étape active (personnage choisi). */
  rider?: { character: CharacterId; stageId: number };
}) {
  const pts = stages.map((s) => [px(s.map.lon), py(s.map.lat)] as const);
  const doneCount = stages.filter((s) => stateOf(s.id) === "done").length;
  const insetBox = { lonMin: 9.98, lonMax: 10.4, latMin: 36.66, latMax: 36.92 };

  return (
    <svg viewBox="0 0 360 720" className="h-auto w-full max-w-[420px]" role="img" aria-label={label} style={{ direction: "ltr" }}>
      <path d={outlinePath} fill="#13224a" stroke="#f6c945" strokeOpacity=".35" strokeWidth="1.5" strokeLinejoin="round" />
      {/* Djerba et Kerkennah */}
      <ellipse cx={px(10.9)} cy={py(33.8)} rx="13" ry="10" fill="#13224a" stroke="#f6c945" strokeOpacity=".35" />
      <ellipse cx={px(11.2)} cy={py(34.72)} rx="8" ry="5" fill="#13224a" stroke="#f6c945" strokeOpacity=".35" />

      {/* Route : pointillés, puis trait doré pour les étapes terminées */}
      <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke="#b9c2d8" strokeOpacity=".4" strokeWidth="1.5" strokeDasharray="4 5" />
      {pts.slice(1, doneCount + 1).map((p, i) => (
        <line
          key={i}
          x1={pts[i][0]}
          y1={pts[i][1]}
          x2={p[0]}
          y2={p[1]}
          pathLength={1}
          className="escape-draw"
          stroke="#f6c945"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      ))}

      {/* Cadre de la zone agrandie */}
      <rect
        x={px(insetBox.lonMin)}
        y={py(insetBox.latMax)}
        width={px(insetBox.lonMax) - px(insetBox.lonMin)}
        height={py(insetBox.latMin) - py(insetBox.latMax)}
        fill="none"
        stroke="#f4ead5"
        strokeOpacity=".5"
        strokeDasharray="2 2"
      />

      {stages.map((s, i) =>
        GREATER_TUNIS.includes(s.id) ? (
          <Marker key={s.id} stage={s} x={pts[i][0]} y={pts[i][1]} state={stateOf(s.id)} selected={false} small onSelect={onSelect} />
        ) : (
          <Marker key={s.id} stage={s} x={pts[i][0]} y={pts[i][1]} state={stateOf(s.id)} selected={selected === s.id} onSelect={onSelect} />
        ),
      )}

      {/* Nom de chaque gouvernorat (ceux du Grand Tunis sont dans l'encart) */}
      {stages.map((s, i) =>
        GREATER_TUNIS.includes(s.id) ? null : <StageLabel key={s.id} stage={s} x={pts[i][0]} y={pts[i][1]} lang={lang} />,
      )}

      {/* Encart Grand Tunis */}
      <g>
        <rect x={INSET.x} y={INSET.y} width={INSET.w} height={INSET.h} rx="10" fill="#0b1630" stroke="#f4ead5" strokeOpacity=".5" />
        <text x={INSET.x + 10} y={INSET.y + 16} fontSize="11" fill="#f4ead5" fontWeight="700">
          {insetLabel}
        </text>
        <polyline
          points={GREATER_TUNIS.map((id) => `${ix(stages[id - 1].map.lon)},${iy(stages[id - 1].map.lat)}`).join(" ")}
          fill="none"
          stroke="#b9c2d8"
          strokeOpacity=".5"
          strokeDasharray="3 4"
        />
        {GREATER_TUNIS.map((id) => {
          const s = stages[id - 1];
          return (
            <Marker
              key={id}
              stage={s}
              x={ix(s.map.lon)}
              y={iy(s.map.lat)}
              state={stateOf(id)}
              selected={selected === id}
              onSelect={onSelect}
            />
          );
        })}
        {GREATER_TUNIS.map((id) => {
          const s = stages[id - 1];
          return <StageLabel key={id} stage={s} x={ix(s.map.lon)} y={iy(s.map.lat)} lang={lang} inset />;
        })}
      </g>
      {/* Cavalier : dessiné en dernier pour passer au-dessus des points ; les étapes du Grand Tunis sont dans l'encart */}
      {rider &&
        (() => {
          const s = stages[rider.stageId - 1];
          const inInset = GREATER_TUNIS.includes(s.id);
          return (
            <HorseRider
              character={rider.character}
              x={inInset ? ix(s.map.lon) : pts[s.id - 1][0]}
              y={inInset ? iy(s.map.lat) : pts[s.id - 1][1]}
              scale={0.85}
            />
          );
        })()}
    </svg>
  );
}
