/** Distingue clairement les faits documentés des scénarios imaginés (exigence de confiance du cahier). */
export function ClassificationBadge({
  futur,
  labels,
  className = "",
}: {
  futur: boolean;
  labels: { real: string; future: string };
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
        futur ? "bg-navy-700 text-stone-100" : "bg-[#dfe9e1] text-[#2f5a3d]"
      } ${className}`}
    >
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${futur ? "bg-brass-500" : "bg-[#3f7a52]"}`} />
      {futur ? labels.future : labels.real}
    </span>
  );
}

export function TypeBadge({ label }: { label: string }) {
  return <span className="inline-flex rounded-full border border-sand-400 px-2.5 py-1 text-xs text-charcoal/80">{label}</span>;
}
