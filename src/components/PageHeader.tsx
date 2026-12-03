import type { ReactNode } from "react";

export function PageHeader({
  title,
  lead,
  kicker,
  color,
  children,
}: {
  title: string;
  lead?: string;
  kicker?: ReactNode;
  color?: string;
  children?: ReactNode;
}) {
  return (
    <section
      className="bg-zellige border-b border-white/10"
      style={color ? { backgroundColor: `${color}1f` } : undefined}
    >
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20">
        {kicker && <div className="mb-4">{kicker}</div>}
        <h1 className="font-display text-4xl font-bold sm:text-5xl">{title}</h1>
        {lead && <p className="mt-4 max-w-3xl text-lg leading-relaxed text-brume">{lead}</p>}
        {children}
      </div>
    </section>
  );
}
