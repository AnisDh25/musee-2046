import type { ReactNode } from "react";

export function PageHeader({
  title,
  lead,
  kicker,
  color,
  children,
  image,
}: {
  title: string;
  lead?: string;
  kicker?: ReactNode;
  color?: string;
  children?: ReactNode;
  image?: string | null;
}) {
  return (
    <section
      className="bg-zellige relative isolate overflow-hidden border-b border-white/10"
      style={color ? { backgroundColor: `${color}1f` } : undefined}
    >
      {image && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-50" />
          <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-nuit via-nuit/80 to-nuit/30 rtl:bg-gradient-to-l" />
        </>
      )}
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20">
        {kicker && <div className="mb-4">{kicker}</div>}
        <h1 className="font-display text-4xl font-bold sm:text-5xl">{title}</h1>
        {lead && <p className="mt-4 max-w-3xl text-lg leading-relaxed text-brume">{lead}</p>}
        {children}
      </div>
    </section>
  );
}
