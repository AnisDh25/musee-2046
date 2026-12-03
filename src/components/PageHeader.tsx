import type { ReactNode } from "react";

/**
 * Hero éditorial des pages intérieures.
 * - sans image : bandeau clair (pierre), titre serif ;
 * - avec image : photo pleine largeur, voile marine, texte clair.
 */
export function PageHeader({
  title,
  lead,
  kicker,
  eyebrow,
  children,
  image,
  dark,
}: {
  title: string;
  lead?: string;
  kicker?: ReactNode;
  eyebrow?: string;
  children?: ReactNode;
  image?: string | null;
  dark?: boolean;
}) {
  const onPhoto = Boolean(image) || dark;
  return (
    <section
      className={`relative isolate overflow-hidden ${onPhoto ? "dark-zone" : "border-b border-stone-200 bg-stone-100"}`}
    >
      {image && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt="" fetchPriority="high" className="absolute inset-0 -z-10 h-full w-full object-cover" />
          <span
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-gradient-to-r from-navy-900 via-navy-900/80 to-navy-900/10 rtl:bg-gradient-to-l"
          />
        </>
      )}
      <div className={`mx-auto max-w-[90rem] px-4 sm:px-6 lg:px-10 ${onPhoto ? "py-16 md:py-28" : "py-12 md:py-16"}`}>
        {kicker && <div className="mb-6">{kicker}</div>}
        {eyebrow && <p className={`eyebrow mb-4 ${onPhoto ? "text-brass-500" : "text-museum-blue"}`}>{eyebrow}</p>}
        <h1 className="max-w-3xl font-display text-4xl leading-[1.05] font-semibold sm:text-6xl">{title}</h1>
        {lead && (
          <p className={`mt-5 max-w-2xl text-lg leading-relaxed ${onPhoto ? "text-stone-200" : "text-charcoal/75"}`}>{lead}</p>
        )}
        {children}
      </div>
    </section>
  );
}
