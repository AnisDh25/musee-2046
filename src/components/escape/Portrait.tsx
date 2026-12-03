import type { CharacterId } from "@/data/escape";

// Portraits originaux en SVG (même cadrage et même style 2D pour les deux personnages).
export function Portrait({ who, className = "" }: { who: CharacterId; className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`halo-${who}`} cx="70%" cy="28%" r="70%">
          <stop offset="0" stopColor="#f6c945" stopOpacity=".35" />
          <stop offset=".55" stopColor="#13224a" stopOpacity=".2" />
          <stop offset="1" stopColor="#0b1630" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`clip-${who}`}>
          <circle cx="100" cy="100" r="96" />
        </clipPath>
      </defs>
      <circle cx="100" cy="100" r="96" fill="#13224a" />
      <g clipPath={`url(#clip-${who})`}>
        <circle cx="100" cy="100" r="96" fill={`url(#halo-${who})`} />
        <circle cx="150" cy="48" r="18" fill="#f6c945" opacity=".9" />
        <circle cx="157" cy="43" r="15" fill="#13224a" opacity=".85" />
        {who === "elissa" ? <Elissa /> : <Hannibal />}
      </g>
      <circle cx="100" cy="100" r="96" fill="none" stroke="#f6c945" strokeOpacity=".5" strokeWidth="2" />
    </svg>
  );
}

function Elissa() {
  return (
    <g>
      {/* Cheveux arrière */}
      <path d="M58 98c-4-38 18-62 44-62s46 22 42 62c-2 26 6 44 10 60H48c6-18 12-34 10-60z" fill="#2a1630" />
      {/* Cou et épaules, étoffe pourpre de Carthage */}
      <rect x="88" y="118" width="24" height="26" rx="8" fill="#c98b62" />
      <path d="M30 200c4-38 30-58 70-58s66 20 70 58z" fill="#b0468c" />
      <path d="M62 160c14 14 62 14 76 0l6 40H56z" fill="#8a2f6b" />
      {/* Collier d'or */}
      <path d="M78 146c10 10 34 10 44 0" fill="none" stroke="#f6c945" strokeWidth="4" strokeLinecap="round" />
      <circle cx="100" cy="158" r="5" fill="#f6c945" />
      {/* Visage */}
      <ellipse cx="100" cy="94" rx="27" ry="32" fill="#d9a074" />
      {/* Cheveux avant */}
      <path d="M72 92c0-26 12-40 28-40s30 12 30 40c-8-14-20-20-30-20s-22 6-28 20z" fill="#2a1630" />
      {/* Diadème */}
      <path d="M74 74c16-10 36-10 52 0" fill="none" stroke="#f6c945" strokeWidth="4" strokeLinecap="round" />
      <path d="M100 62l5 8-5 7-5-7z" fill="#f6c945" />
      {/* Yeux, sourcils, bouche */}
      <path d="M84 88q6-4 12 0M104 88q6-4 12 0" stroke="#2a1630" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <ellipse cx="90" cy="96" rx="3" ry="3.5" fill="#1b1020" />
      <ellipse cx="110" cy="96" rx="3" ry="3.5" fill="#1b1020" />
      <path d="M92 112q8 5 16 0" stroke="#8a3b3b" strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* Boucles d'oreilles */}
      <circle cx="73" cy="106" r="3.5" fill="#f6c945" />
      <circle cx="127" cy="106" r="3.5" fill="#f6c945" />
    </g>
  );
}

function Hannibal() {
  return (
    <g>
      {/* Cape bleu Sidi Bou Saïd et cuirasse de bronze */}
      <path d="M26 200c4-40 32-60 74-60s70 20 74 60z" fill="#5b9cf0" />
      <path d="M64 200l6-48c18 10 42 10 60 0l6 48z" fill="#b07a3a" />
      <path d="M78 164h44M80 178h40" stroke="#7a5124" strokeWidth="3" strokeLinecap="round" />
      <circle cx="66" cy="150" r="7" fill="#d9a24a" />
      <circle cx="134" cy="150" r="7" fill="#d9a24a" />
      {/* Cou */}
      <rect x="88" y="118" width="24" height="26" rx="8" fill="#a8714b" />
      {/* Visage */}
      <ellipse cx="100" cy="94" rx="27" ry="32" fill="#b98057" />
      {/* Barbe courte */}
      <path d="M74 100c2 22 12 32 26 32s24-10 26-32c-6 8-14 12-26 12s-20-4-26-12z" fill="#2b1d16" />
      {/* Casque de bronze */}
      <path d="M70 86c0-24 14-38 30-38s30 14 30 38c-10-6-20-8-30-8s-20 2-30 8z" fill="#c8913f" />
      <path d="M100 48c-2-10 4-18 14-20-4 8-6 14-6 22z" fill="#b0468c" />
      <path d="M72 84c18-8 38-8 56 0" fill="none" stroke="#7a5124" strokeWidth="3" />
      {/* Yeux, sourcils, bouche */}
      <path d="M83 90l13 2M104 92l13-2" stroke="#2b1d16" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="90" cy="98" rx="3" ry="3.5" fill="#1b1020" />
      <ellipse cx="110" cy="98" rx="3" ry="3.5" fill="#1b1020" />
      <path d="M93 114h14" stroke="#e8c9a8" strokeWidth="3" strokeLinecap="round" />
    </g>
  );
}
