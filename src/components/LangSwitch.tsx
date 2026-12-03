"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Locale } from "@/data/museum";

export function LangSwitch({ lang, label, aria }: { lang: Locale; label: string; aria: string }) {
  const pathname = usePathname() ?? `/${lang}`;
  const other: Locale = lang === "fr" ? "ar" : "fr";
  const href = pathname.replace(/^\/(fr|ar)(?=\/|$)/, `/${other}`);
  return (
    <Link
      href={href}
      hrefLang={other}
      lang={other}
      aria-label={aria}
      className="flex h-10 items-center rounded-full px-3 text-sm text-stone-100 hover:bg-white/10"
    >
      {label}
    </Link>
  );
}
