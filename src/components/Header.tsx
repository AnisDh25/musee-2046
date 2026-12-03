import Link from "next/link";
import type { Locale } from "@/data/museum";
import type { Dict } from "@/i18n/dict";
import { A11yMenu } from "./A11yMenu";
import { LangSwitch } from "./LangSwitch";
import { RestoredCounter } from "./RestoredCounter";
import { MobileNav } from "./MobileNav";

export function Header({ lang, t, total }: { lang: Locale; t: Dict; total: number }) {
  const links = [
    { href: `/${lang}/salles`, label: t.nav.salles },
    { href: `/${lang}/frise`, label: t.nav.frise },
    { href: `/${lang}/visites`, label: t.nav.visites },
    { href: `/${lang}/livre-or`, label: t.nav.livre },
    { href: `/${lang}/archives`, label: t.nav.escape },
    { href: `/${lang}/a-propos`, label: t.nav.apropos },
  ];
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-nuit/85 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6">
        <Link href={`/${lang}`} className="flex items-center gap-3" aria-label={`${t.siteName} — ${t.nav.accueil}`}>
          <span
            aria-hidden="true"
            className="grid h-10 w-10 place-items-center rounded-full bg-lune font-display text-lg font-bold text-nuit"
          >
            ☾
          </span>
          <span className="leading-tight">
            <span className="block font-display text-lg font-bold">{t.siteName}</span>
            <span className="block text-xs text-brume">{t.tagline}</span>
          </span>
        </Link>

        <nav aria-label="Navigation principale" className="ms-6 hidden lg:block">
          <ul className="flex gap-1">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="rounded-full px-3 py-2 text-sm hover:bg-white/5 hover:text-lune">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ms-auto flex items-center gap-2">
          <RestoredCounter total={total} label={t.restored} />
          <LangSwitch lang={lang} label={t.langSwitch} aria={t.langSwitchLabel} />
          <A11yMenu t={t.a11y} />
          <MobileNav links={links} label={t.nav.salles} />
        </div>
      </div>
    </header>
  );
}
