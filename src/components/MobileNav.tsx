"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/data/museum";
import type { Dict } from "@/i18n/dict";
import { isActive, type NavLink } from "./NavLinks";
import { MuseumMark, MuseumWordmark } from "./MuseumMark";
import { AccountButton } from "./AccountButton";

/** Menu mobile : panneau marine plein écran, Échap ferme, focus piégé dans le panneau. */
export function MobileNav({ links, t, lang }: { links: NavLink[]; t: Dict; lang: Locale }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname() ?? "";
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.querySelector<HTMLElement>("a,button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
      if (e.key === "Tab" && panel.current) {
        const items = panel.current.querySelectorAll<HTMLElement>("a,button");
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="xl:hidden">
      <button
        ref={toggle}
        type="button"
        aria-expanded={open}
        aria-controls="mobile-nav"
        aria-label={t.menu}
        onClick={() => setOpen(true)}
        className="grid h-10 w-10 place-items-center rounded-full text-stone-100 hover:bg-white/10"
      >
        <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>
      {open && (
        <div
          ref={panel}
          id="mobile-nav"
          role="dialog"
          aria-modal="true"
          aria-label={t.menu}
          className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-navy-900 text-stone-100"
        >
          <div className="flex h-[4.5rem] items-center justify-between px-4 sm:px-6">
            <Link href={`/${lang}`} onClick={() => setOpen(false)} className="flex items-center gap-3 text-brass-500">
              <MuseumMark className="h-9 w-9" />
              <span className="text-stone-100">
                <MuseumWordmark name={t.siteName} />
              </span>
            </Link>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                toggle.current?.focus();
              }}
              aria-label={t.closeMenu}
              className="grid h-10 w-10 place-items-center rounded-full hover:bg-white/10"
            >
              <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
          <nav aria-label={t.mainNav} className="flex-1 px-4 pt-6 pb-10 sm:px-6">
            <ul className="divide-y divide-white/10 border-y border-white/10">
              {links.map((l) => {
                const active = isActive(pathname, l);
                return (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      onClick={() => setOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center justify-between py-4 font-display text-3xl ${active ? "text-brass-500" : "hover:text-brass-500"}`}
                    >
                      {l.label}
                      <span aria-hidden="true" className="text-lg rtl:rotate-180">
                        →
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <AccountButton lang={lang} copy={t.compte} variant="mobile" onNavigate={() => setOpen(false)} />
            <p className="mt-8 text-sm text-stone-200/70">{t.footer.notice}</p>
          </nav>
        </div>
      )}
    </div>
  );
}
