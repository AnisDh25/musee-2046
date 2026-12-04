"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Locale } from "@/data/museum";
import type { Dict } from "@/i18n/dict";

/** Invitation à se connecter, qui ramène sur la page courante après connexion ou inscription. */
export function LoginRequired({
  lang,
  copy,
  message,
  tone = "light",
  className = "",
}: {
  lang: Locale;
  copy: Dict["compte"];
  message: string;
  tone?: "light" | "dark";
  className?: string;
}) {
  const path = usePathname();
  const suite = encodeURIComponent(path || `/${lang}`);
  const dark = tone === "dark";
  return (
    <div
      className={`rounded-lg border p-5 ${dark ? "border-white/15 bg-white/5 text-stone-100" : "border-sand-400 bg-[#fbf6ec] text-charcoal"} ${className}`}
    >
      <p className="leading-relaxed">{message}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <Link
          href={`/${lang}/connexion?suite=${suite}`}
          className={`inline-flex min-h-11 items-center rounded-full px-6 font-semibold ${dark ? "bg-brass-500 text-navy-900 hover:brightness-110" : "bg-navy-900 text-stone-100 hover:bg-navy-700"}`}
        >
          {copy.loginCta}
        </Link>
        <Link
          href={`/${lang}/connexion?mode=inscription&suite=${suite}`}
          className={`inline-flex min-h-11 items-center rounded-full border px-6 font-semibold ${dark ? "border-white/30 hover:border-brass-500 hover:text-brass-500" : "border-navy-900 text-navy-900 hover:bg-navy-900 hover:text-stone-100"}`}
        >
          {copy.signupCta}
        </Link>
      </div>
    </div>
  );
}
