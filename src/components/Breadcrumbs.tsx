import Link from "next/link";

export function Breadcrumbs({
  items,
  label,
  light = false,
}: {
  items: { href?: string; label: string }[];
  label: string;
  light?: boolean;
}) {
  return (
    <nav aria-label={label} className={`text-sm ${light ? "text-stone-200/80" : "text-grey-500"}`}>
      <ol className="flex flex-wrap items-center gap-2">
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-2">
            {i > 0 && (
              <span aria-hidden="true" className="opacity-60">
                ›
              </span>
            )}
            {it.href ? (
              <Link href={it.href} className={light ? "hover:text-white" : "hover:text-charcoal"}>
                {it.label}
              </Link>
            ) : (
              <span aria-current="page" className={light ? "text-white" : "text-charcoal"}>
                {it.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
