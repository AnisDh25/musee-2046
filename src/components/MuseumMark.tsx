/** Emblème du musée : arche tunisienne (porte de Sidi Bou Saïd) en laiton, SVG en ligne. */
export function MuseumMark({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M7 37V17a13 13 0 0 1 26 0v20" />
      <path d="M11.5 37V17.5a8.5 8.5 0 0 1 17 0V37" />
      <path d="M20 9v28" strokeWidth="1.1" />
      <path d="M4 37h32" />
      <circle cx="16.8" cy="25" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="23.2" cy="25" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function MuseumWordmark({ name }: { name: string }) {
  // « Musée 2046 » → MUSÉE / 2046 sur deux lignes, comme une plaque de musée
  const [word, year] = name.split(/\s+(?=\d)/);
  return (
    <span className="font-display leading-[0.95]">
      <span className="block text-[0.95rem] font-semibold tracking-[0.12em] uppercase rtl:tracking-normal">{word}</span>
      <span className="block text-2xl font-semibold" dir="ltr">
        {year}
      </span>
    </span>
  );
}
