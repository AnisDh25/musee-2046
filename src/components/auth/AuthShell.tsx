import type { ReactNode } from "react";
import { imageFor } from "@/data/images";

/** Mise en page des pages de connexion : photo du musée à gauche, formulaire à droite. */
export function AuthShell({ eyebrow, title, lead, children }: { eyebrow: string; title: string; lead?: string; children: ReactNode }) {
  const photo = imageFor("home-hero");
  return (
    <div className="grid min-h-[calc(100vh-4.5rem)] lg:grid-cols-2">
      <div className="relative hidden overflow-hidden lg:block">
        {photo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt="" className="absolute inset-0 h-full w-full object-cover" fetchPriority="high" />
        )}
        <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-navy-900/80 via-navy-900/20 to-transparent" />
      </div>
      <div className="flex items-center px-4 py-14 sm:px-8">
        <div className="mx-auto w-full max-w-md">
          <p className="eyebrow mb-4 text-museum-blue">{eyebrow}</p>
          <h1 className="font-display text-4xl leading-tight font-semibold text-navy-900 sm:text-5xl">{title}</h1>
          {lead && <p className="mt-4 leading-relaxed text-charcoal/75">{lead}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
