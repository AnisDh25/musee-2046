/* Paysage nocturne de Sidi Bou Saïd : falaise, phare, golfe de Tunis, Bou Kornine, marina.
   Purement décoratif (aria-hidden). Les animations sont coupées par les réglages « réduire les animations ». */

const W = 1600;
const HORIZON = 560;

// Vague répétée (longueur d'onde 100) sur 2 × la largeur pour un défilement sans couture.
function wave(y: number, amp: number) {
  let d = `M0 ${y}`;
  for (let x = 0; x < W * 2; x += 100) d += ` q25 ${-amp} 50 0 t50 0`;
  return d;
}

const STARS = [
  [120, 80], [260, 150], [420, 60], [560, 190], [700, 90], [860, 40], [980, 170], [1120, 70],
  [1240, 210], [1500, 90], [1560, 260], [80, 260], [640, 300], [900, 260], [1050, 330], [340, 330],
] as const;

const HOUSES = [
  // x, y(top), w, h
  [20, 520, 70, 80], [80, 500, 60, 100], [135, 488, 80, 112], [210, 470, 56, 130], [330, 482, 64, 118],
  [388, 500, 70, 100], [452, 522, 54, 78],
] as const;

export function SidiSeascape() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 h-full w-full"
      viewBox={`0 0 ${W} 900`}
      preserveAspectRatio="xMidYMax slice"
    >
      <defs>
        <linearGradient id="sea-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#060e24" />
          <stop offset="1" stopColor="#16285a" />
        </linearGradient>
        <linearGradient id="sea-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#174a8f" />
          <stop offset="0.35" stopColor="#0f3570" />
          <stop offset="1" stopColor="#061433" />
        </linearGradient>
        <radialGradient id="sea-moonglow">
          <stop offset="0" stopColor="#f6c945" stopOpacity="0.45" />
          <stop offset="1" stopColor="#f6c945" stopOpacity="0" />
        </radialGradient>
        <mask id="sea-crescent">
          <circle cx="1380" cy="330" r="50" fill="#fff" />
          <circle cx="1356" cy="316" r="44" fill="#000" />
        </mask>
      </defs>

      {/* ciel + étoiles */}
      <rect width={W} height={HORIZON} fill="url(#sea-sky)" />
      {STARS.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 3 ? 1.4 : 2.2} fill="#f4ead5" className="sea-twinkle" style={{ animationDelay: `${(i % 5) * 0.9}s` }} />
      ))}

      {/* lune (sur petits écrans, la lune CSS de l'intro prend le relais) */}
      <g className="max-sm:hidden">
        <circle cx="1380" cy="330" r="140" fill="url(#sea-moonglow)" />
        <rect x="1320" y="270" width="120" height="120" fill="#f6c945" mask="url(#sea-crescent)" />
      </g>

      {/* rive d'en face : cap Bon, Bou Kornine et ses deux cornes, lumières de La Goulette */}
      <path d={`M640 ${HORIZON} Q900 548 1180 552 T${W} 546 V${HORIZON} Z`} fill="#13234d" />
      <path
        d={`M860 ${HORIZON} L940 530 Q990 486 1022 504 Q1050 470 1088 494 Q1140 520 1250 548 L1300 ${HORIZON} Z`}
        fill="#1a2c5c"
      />
      {[600, 640, 672, 700, 735, 770, 812, 845, 1320, 1360, 1410, 1452].map((x, i) => (
        <circle key={x} cx={x} cy={HORIZON - 3} r="1.8" fill="#f6c945" className="sea-twinkle" style={{ animationDelay: `${i * 0.4}s` }} />
      ))}

      {/* mer */}
      <rect y={HORIZON} width={W} height={900 - HORIZON} fill="url(#sea-water)" />
      {/* reflet de lune */}
      <g className="max-sm:hidden">
        {Array.from({ length: 14 }, (_, i) => {
          const y = HORIZON + 14 + i * 24;
          const w = 30 + i * 9;
          return (
            <rect
              key={i}
              x={1380 - w / 2}
              y={y}
              width={w}
              height="4"
              rx="2"
              fill="#f6c945"
              opacity={0.55 - i * 0.03}
              className="sea-shimmer"
              style={{ animationDelay: `${(i % 4) * 0.35}s` }}
            />
          );
        })}
      </g>
      {/* vagues qui défilent */}
      {[
        [HORIZON + 30, 3, 0.18, "sea-wave-slow"],
        [HORIZON + 90, 5, 0.22, "sea-wave"],
        [HORIZON + 170, 7, 0.26, "sea-wave-slow"],
        [HORIZON + 260, 9, 0.3, "sea-wave"],
      ].map(([y, a, o, cls], i) => (
        <path
          key={i}
          d={wave(y as number, a as number)}
          fill="none"
          stroke="#9cc4ff"
          strokeOpacity={o as number}
          strokeWidth="2"
          className={cls as string}
        />
      ))}

      {/* falaise, maisons blanches aux portes bleues, phare de Jebel Menara */}
      <path d={`M0 900 V560 Q90 520 170 505 L280 488 Q380 486 440 520 Q520 580 560 900 Z`} fill="#1b2a55" />
      {HOUSES.map(([x, y, w, h], i) => (
        <g key={i}>
          <rect x={x} y={y} width={w} height={h} fill="#eef0f3" />
          <rect x={x + w / 2 - 7} y={y + h - 26} width="14" height="26" rx="7" fill="#1f5fb0" />
          <rect x={x + 8} y={y + 14} width="10" height="12" fill="#1f5fb0" />
          {w > 60 && <rect x={x + w - 18} y={y + 14} width="10" height="12" fill="#1f5fb0" />}
          {i % 3 === 1 && <path d={`M${x + 8} ${y} q${w / 2 - 8} -34 ${w - 16} 0`} fill="#eef0f3" />}
        </g>
      ))}
      <g>
        <rect x="282" y="400" width="26" height="84" fill="#eef0f3" />
        <rect x="278" y="392" width="34" height="10" fill="#1f5fb0" />
        <circle cx="295" cy="384" r="9" fill="#f6c945" className="sea-lamp" />
        <path d="M295 384 L760 330 L760 410 Z" fill="#f6c945" opacity="0.06" className="sea-beam" />
      </g>

      {/* marina : jetée et voiliers */}
      <path d="M530 812 H700" stroke="#d8dbe2" strokeWidth="5" strokeLinecap="round" opacity="0.7" />
      {[575, 645].map((x, i) => (
        <g key={x} className="sea-bob" style={{ animationDelay: `${i * 0.7}s`, transformOrigin: `${x}px 800px` }}>
          <path d={`M${x - 22} 790 H${x + 22} L${x + 14} 802 H${x - 14} Z`} fill="#eef0f3" />
          <path d={`M${x} 790 V748`} stroke="#eef0f3" strokeWidth="2" />
          <path d={`M${x + 2} 752 L${x + 18} 786 H${x + 2} Z`} fill="#cfd6e4" opacity="0.8" />
          <circle cx={x} cy="746" r="2.4" fill="#f6c945" />
        </g>
      ))}
    </svg>
  );
}
