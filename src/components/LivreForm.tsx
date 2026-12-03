"use client";

import { useActionState, useEffect, useRef } from "react";
import { signer, type LivreState } from "@/app/actions";
import type { Dict } from "@/i18n/dict";
import type { Locale } from "@/data/museum";

export function LivreForm({ t, lang }: { t: Dict["livre"]; lang: Locale }) {
  const [state, action, pending] = useActionState<LivreState, FormData>(signer, { status: "idle" });
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "ok") form.current?.reset();
  }, [state]);

  return (
    <form ref={form} action={action} className="space-y-4 rounded-3xl border border-white/10 bg-nuit-2 p-6">
      <input type="hidden" name="lang" value={lang} />
      <div>
        <label htmlFor="pseudo" className="mb-1 block font-semibold">
          {t.pseudo}
        </label>
        <input
          id="pseudo"
          name="pseudo"
          required
          maxLength={40}
          autoComplete="nickname"
          className="w-full rounded-xl border border-white/15 bg-nuit px-4 py-3 focus:border-lune"
        />
      </div>
      <div>
        <label htmlFor="message" className="mb-1 block font-semibold">
          {t.message}
        </label>
        <textarea
          id="message"
          name="message"
          required
          maxLength={500}
          rows={4}
          className="w-full rounded-xl border border-white/15 bg-nuit px-4 py-3 focus:border-lune"
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-lune px-6 py-3 font-bold text-nuit hover:brightness-110 disabled:opacity-60"
      >
        {t.send}
      </button>
      <p role="status" className="text-sm">
        {state.status === "ok" && <span className="text-emerald-300">{t.thanks}</span>}
        {state.status === "error" && <span className="text-rose-300">{t.error}</span>}
      </p>
    </form>
  );
}
