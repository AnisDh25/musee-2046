"use client";

import { useActionState, useEffect, useRef } from "react";
import Link from "next/link";
import { signer, type LivreState } from "@/app/actions";
import type { Dict } from "@/i18n/dict";
import type { Locale } from "@/data/museum";
import { useAccount } from "@/lib/use-account";
import { LoginRequired } from "./auth/LoginRequired";

const field =
  "w-full rounded-md border border-sand-400 bg-white px-4 py-3 text-charcoal placeholder:text-grey-500 focus:border-museum-blue focus:outline-none focus-visible:outline-3 focus-visible:outline-museum-blue";

export function LivreForm({ t, account: accountCopy, lang }: { t: Dict["livre"]; account: Dict["compte"]; lang: Locale }) {
  const [state, action, pending] = useActionState<LivreState, FormData>(signer, { status: "idle" });
  const form = useRef<HTMLFormElement>(null);
  const account = useAccount();

  useEffect(() => {
    if (state.status === "ok") form.current?.reset();
  }, [state]);

  if (account.status === "loading") return <div className="h-80 animate-pulse rounded-lg bg-stone-200/60 motion-reduce:animate-none" />;
  if (account.status === "guest" || state.status === "auth")
    return <LoginRequired lang={lang} copy={accountCopy} message={accountCopy.loginToSign} />;

  return (
    <form ref={form} action={action} className="space-y-4 rounded-lg border border-stone-200 bg-stone-200/50 p-6">
      <input type="hidden" name="lang" value={lang} />
      <div>
        <label htmlFor="pseudo" className="mb-1.5 block text-sm font-semibold">
          {t.pseudo}
        </label>
        <input id="pseudo" name="pseudo" required maxLength={40} autoComplete="nickname" defaultValue={account.name} className={field} />
      </div>
      <div>
        <label htmlFor="message" className="mb-1.5 block text-sm font-semibold">
          {t.message}
        </label>
        <textarea id="message" name="message" required maxLength={500} rows={5} className={field} />
      </div>
      <div className="space-y-2">
        <label htmlFor="publicationConsent" className="flex items-start gap-3 text-sm leading-relaxed text-charcoal">
          <input id="publicationConsent" name="publicationConsent" type="checkbox" required className="mt-1 h-4 w-4 shrink-0 accent-[#9b783d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-museum-blue" />
          <span>{t.publicationConsent}</span>
        </label>
        <Link href={`/${lang}/confidentialite`} className="inline-block text-xs text-museum-blue underline underline-offset-4 hover:text-navy-900">
          {t.privacyLink}
        </Link>
      </div>
      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-brass-500 px-6 py-3 font-semibold text-navy-900 transition hover:bg-[#c7ad7d] disabled:opacity-60"
      >
        {t.send}
      </button>
      <p role="status" className="text-sm">
        {state.status === "ok" && <span className="text-[#2f5a3d]">{t.thanks}</span>}
        {state.status === "error" && <span className="text-[#a3322a]">{t.error}</span>}
        {state.status === "consent" && <span className="text-[#a3322a]">{t.publicationConsentRequired}</span>}
      </p>
      <p className="text-xs leading-relaxed text-grey-500">{t.privacy}</p>
    </form>
  );
}
