import type { ReactNode } from "react";
import { imageFor } from "@/data/images";

// Illustrations vectorielles de la boutique : badges à collectionner et pictogrammes
// des objets symboliques (en attendant leurs photos).

const BADGE_MOTIF: Record<string, ReactNode> = {
  explorateur: (
    <g fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <circle cx="60" cy="62" r="18" />
      <path d="M60 50v12l8 6" />
    </g>
  ),
  climat: (
    <g fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M48 72c0-16 10-26 26-28-2 16-12 26-26 28Z" />
      <path d="M48 72l14-14" />
      <path d="M40 80c6-4 10-4 16 0s10 4 16 0 10-4 16 0" />
    </g>
  ),
  porte: (
    <g fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round">
      <path d="M48 82V58a12 12 0 0 1 24 0v24Z" />
      <path d="M60 46v36" />
      <circle cx="55" cy="66" r="1.6" fill="currentColor" />
      <circle cx="65" cy="66" r="1.6" fill="currentColor" />
    </g>
  ),
  savoir: (
    <g fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round">
      <path d="M40 52c8-4 14-4 20 0v28c-6-4-12-4-20 0Z" />
      <path d="M80 52c-8-4-14-4-20 0v28c6-4 12-4 20 0Z" />
    </g>
  ),
  energie: (
    <g fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <circle cx="60" cy="64" r="9" />
      <path d="M60 46v5M60 77v5M42 64h5M73 64h5M47 51l4 4M69 73l4 4M47 77l4-4M69 55l4-4" />
    </g>
  ),
  etoiles: (
    <g fill="currentColor">
      <path d="M66 44a20 20 0 1 0 0 36 16 16 0 1 1 0-36Z" />
      <path d="M78 52l1.8 4.2 4.2 1.8-4.2 1.8L78 64l-1.8-4.2-4.2-1.8 4.2-1.8Z" />
      <circle cx="84" cy="74" r="1.8" />
    </g>
  ),
};

/** Badge rond : arche du musée, laiton sur marine. */
/** Avatar / badge : photo de la médaille si elle existe, sinon l'illustration vectorielle. */
export function Avatar({ variant, className = "" }: { variant: string; className?: string }) {
  const src = imageFor(`avatar-${variant}`);
  if (!src) return <BadgeArt variant={variant} className={className} />;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- petite image déjà optimisée (WebP 512 px)
    <img src={src} alt="" aria-hidden="true" width={512} height={512} loading="lazy" decoding="async" className={`aspect-square rounded-full object-cover ring-2 ring-brass-500/60 ${className}`} />
  );
}

export function BadgeArt({ variant, className = "" }: { variant: string; className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <circle cx="60" cy="60" r="56" fill="#101d2a" />
      <circle cx="60" cy="60" r="50" fill="none" stroke="#b79b69" strokeWidth="2" strokeDasharray="2 5" />
      <path d="M36 92V58a24 24 0 0 1 48 0v34" fill="none" stroke="#b79b69" strokeWidth="2" opacity=".55" />
      <g className="text-brass-500" color="#b79b69">{BADGE_MOTIF[variant]}</g>
    </svg>
  );
}

const OBJECT_ICON: Record<string, ReactNode> = {
  mug: <path d="M34 40h40v34a10 10 0 0 1-10 10H44a10 10 0 0 1-10-10Zm40 8h6a8 8 0 0 1 0 16h-6" />,
  tote: <path d="M30 46h60l-6 40H36Zm16 0v-6a14 14 0 0 1 28 0v6" />,
  affiche: <path d="M38 30h44v60H38Zm8 40 10-12 8 8 6-6 6 10M52 46a4 4 0 1 0 0-.1" />,
  cle: <path d="M50 30h20v26a10 10 0 0 1-20 0Zm10 36v20m0-10h8m-8 6h6M56 38a4 4 0 0 1 8 0v10h-8Z" />,
  carnet: <path d="M38 30h40v60H38Zm8 0v60m8-44h16m-16 8h16" />,
  zellige: <path d="M60 30l8 14 16 2-12 12 4 16-16-8-16 8 4-16-12-12 16-2Z" />,
};

/** Pictogramme d'un objet symbolique, sur fond pierre. */
export function ObjectArt({ variant, className = "" }: { variant: string; className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <rect width="120" height="120" fill="#e9e4d9" />
      <g fill="none" stroke="#233d57" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">
        {OBJECT_ICON[variant]}
      </g>
    </svg>
  );
}

/** Certificat : feuille crème à liseré laiton. */
export function CertificateArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 90" className={className} aria-hidden="true">
      <rect width="120" height="90" fill="#233d57" />
      <rect x="20" y="12" width="80" height="66" fill="#faf9f6" />
      <rect x="25" y="17" width="70" height="56" fill="none" stroke="#b79b69" strokeWidth="1" />
      <path d="M40 32h40M46 40h28M42 48h36" stroke="#292d30" strokeWidth="2" opacity=".5" />
      <circle cx="60" cy="62" r="6" fill="#b79b69" />
    </svg>
  );
}
