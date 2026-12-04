"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavLink = { href: string; label: string; exact?: boolean; short?: string };

export const isActive = (pathname: string, l: NavLink) =>
  l.exact ? pathname === l.href : pathname === l.href || pathname.startsWith(`${l.href}/`);

/** Navigation principale (bureau) : souligné laiton sur la page active. */
export function NavLinks({ links, label }: { links: NavLink[]; label: string }) {
  const pathname = usePathname() ?? "";
  return (
    <nav aria-label={label} className="hidden xl:block">
      <ul className="flex items-center gap-1">
        {links.map((l) => {
          const active = isActive(pathname, l);
          return (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={`relative block px-2.5 py-2 text-sm whitespace-nowrap transition-colors after:absolute after:inset-x-2.5 after:-bottom-0.5 after:h-px after:origin-center after:bg-brass-500 after:transition-transform ${
                  active ? "text-white after:scale-x-100" : "text-stone-200/80 after:scale-x-0 hover:text-white hover:after:scale-x-100"
                }`}
              >
                {l.short ?? l.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
