/* Panorama nocturne de Sidi Bou Saïd sur le golfe de Tunis (image générée avec Gemini),
   animé par scripts/animate-sea.ts : la mer ondule, le reflet de lune scintille.
   Si l'utilisateur réduit les animations, seule l'image fixe (poster) est affichée. */
export function SidiSeascape() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/intro/sidi-sea-poster.webp"
        alt=""
        className="absolute inset-0 h-full w-full object-cover object-[40%_center]"
        fetchPriority="high"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/intro/sidi-sea.webp"
        alt=""
        className="sea-anim absolute inset-0 h-full w-full object-cover object-[40%_center]"
      />
      {/* voile pour la lisibilité du titre et du bouton */}
      <span className="absolute inset-0 bg-gradient-to-b from-navy-900/80 via-navy-900/20 to-navy-900/75" />
    </div>
  );
}
