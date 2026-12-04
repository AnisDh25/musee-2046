import Link from "next/link";
import type { Locale } from "@/data/museum";
import type { Dict } from "@/i18n/dict";
import { MuseumMark, MuseumWordmark } from "./MuseumMark";

export function Footer({ lang, t }: { lang: Locale; t: Dict }) {
  const links = [
    { href: `/${lang}/boutique`, label: t.nav.boutique },
    { href: `/${lang}/detective`, label: t.detective.nav },
    { href: `/${lang}/a-propos`, label: t.nav.apropos },
    { href: `/${lang}/mentions-legales`, label: t.footer.legal },
    { href: `/${lang}/confidentialite`, label: t.footer.privacy },
    { href: `/${lang}/a-propos#accessibilite`, label: t.footer.accessibility },
  ];
  return (
    <footer className="bg-navy-900 text-stone-200 print:hidden">
      <div className="mx-auto flex max-w-[90rem] flex-col gap-8 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-10">
        <Link href={`/${lang}`} className="flex items-center gap-3 text-brass-500" aria-label={t.siteName}>
          <MuseumMark className="h-10 w-10" />
          <span className="text-stone-100">
            <MuseumWordmark name={t.siteName} />
          </span>
        </Link>
        <nav aria-label={t.footer.nav}>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-brass-500">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="space-y-1 text-sm lg:text-end">
          <p className="text-stone-100">{t.footer.place}</p>
          <p className="text-xs text-stone-200/70">{t.footer.made}</p>
        </div>
      </div>
      <p className="border-t border-white/10 px-4 py-4 text-center text-xs text-stone-200/60">{t.footer.notice}</p>
    </footer>
  );
}
