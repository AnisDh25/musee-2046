import Link from "next/link";
import type { Locale } from "@/data/museum";
import type { Dict } from "@/i18n/dict";
import { A11yMenu } from "./A11yMenu";
import { AccountButton } from "./AccountButton";
import { LangSwitch } from "./LangSwitch";
import { RestoredCounter } from "./RestoredCounter";
import { MobileNav } from "./MobileNav";
import { NavLinks, type NavLink } from "./NavLinks";
import { MuseumMark, MuseumWordmark } from "./MuseumMark";

export function Header({ lang, t, total }: { lang: Locale; t: Dict; total: number }) {
  const links: NavLink[] = [
    { href: `/${lang}`, label: t.nav.accueil, exact: true },
    { href: `/${lang}/salles`, label: t.nav.salles },
    { href: `/${lang}/frise`, label: t.nav.frise },
    { href: `/${lang}/visites`, label: t.nav.visites, short: t.navShort.visites },
    { href: `/${lang}/roue`, label: t.nav.roulette, short: t.navShort.roulette },
    { href: `/${lang}/boutique`, label: t.nav.boutique },
    { href: `/${lang}/livre-or`, label: t.nav.livre },
    { href: `/${lang}/archives`, label: t.nav.escape },
    { href: `/${lang}/a-propos`, label: t.nav.apropos },
  ];
  return (
    <header className="sticky top-0 z-40 print:hidden border-b border-white/10 bg-navy-900/95 text-stone-100 backdrop-blur supports-[backdrop-filter]:bg-navy-900/85">
      <div className="mx-auto flex h-[4.5rem] max-w-[90rem] items-center gap-6 px-4 sm:px-6 lg:px-10">
        <Link href={`/${lang}`} className="flex shrink-0 items-center gap-3 text-brass-500" aria-label={`${t.siteName} — ${t.nav.accueil}`}>
          <MuseumMark className="h-10 w-10" />
          <span className="text-stone-100">
            <MuseumWordmark name={t.siteName} />
          </span>
        </Link>

        <div className="mx-auto">
          <NavLinks links={links} label={t.mainNav} />
        </div>

        <div className="ms-auto flex items-center gap-1.5 xl:ms-0">
          <RestoredCounter total={total} label={t.restored} />
          <LangSwitch lang={lang} label={t.langSwitch} aria={t.langSwitchLabel} />
          <A11yMenu t={t.a11y} />
          <AccountButton lang={lang} copy={t.compte} />
          <MobileNav links={links} t={t} lang={lang} />
        </div>
      </div>
    </header>
  );
}
