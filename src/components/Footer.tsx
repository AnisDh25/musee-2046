import Link from "next/link";
import type { Locale } from "@/data/museum";
import type { Dict } from "@/i18n/dict";

export function Footer({ lang, t }: { lang: Locale; t: Dict }) {
  return (
    <footer className="mt-24 border-t border-white/10 bg-nuit-2/60">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-10 text-sm text-brume sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <p>{t.footer.made}</p>
          <p className="text-xs">{t.footer.notice}</p>
        </div>
        <ul className="flex flex-wrap gap-4">
          <li>
            <Link href={`/${lang}/mentions-legales`} className="hover:text-lune">
              {t.footer.legal}
            </Link>
          </li>
          <li>
            <Link href={`/${lang}/confidentialite`} className="hover:text-lune">
              {t.footer.privacy}
            </Link>
          </li>
        </ul>
      </div>
    </footer>
  );
}
