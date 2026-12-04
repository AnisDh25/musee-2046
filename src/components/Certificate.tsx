"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import type { Locale } from "@/data/museum";
import type { Dict } from "@/i18n/dict";
import { getCertificateName, setCertificateName } from "@/lib/boutique-client";
import { MuseumMark } from "./MuseumMark";
import { useWallet } from "./Boutique";

const fmt = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ""));
const noop = () => () => {};

export function Certificate({ lang, copy, siteName }: { lang: Locale; copy: Dict["boutique"]; siteName: string }) {
  const { profile, achats } = useWallet();
  const savedName = useSyncExternalStore(noop, getCertificateName, () => "");
  const [name, setName] = useState<string | null>(null);
  const shown = name ?? savedName;
  const unlocked = achats.some((a) => a.itemId === "certificat-visite");
  // Date lue uniquement dans le navigateur (pas au pré-rendu).
  const date = useSyncExternalStore(
    noop,
    () => new Intl.DateTimeFormat(lang === "ar" ? "ar-TN" : "fr-FR", { dateStyle: "long" }).format(Date.now()),
    () => "",
  );
  const back = (
    <Link href={`/${lang}/boutique`} className="text-museum-blue underline underline-offset-4 hover:text-navy-900 print:hidden">
      {copy.certBack}
    </Link>
  );

  if (!unlocked)
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="font-display text-4xl font-semibold text-navy-900">{copy.certTitle}</h1>
        <p className="mt-5 text-charcoal/75">{copy.certLocked}</p>
        <p className="mt-8">{back}</p>
      </div>
    );

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 print:p-0">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 print:hidden">
        <label className="block">
          <span className="text-sm font-semibold text-charcoal">{copy.certName}</span>
          <input
            value={shown}
            maxLength={40}
            placeholder={copy.certNamePlaceholder}
            onChange={(e) => {
              setName(e.target.value);
              setCertificateName(e.target.value);
            }}
            className="mt-2 block w-72 max-w-full rounded-md border border-sand-400 bg-white px-4 py-2.5 focus-visible:outline-2 focus-visible:outline-museum-blue"
          />
        </label>
        <button
          type="button"
          onClick={() => window.print()}
          className="min-h-11 rounded-full bg-navy-900 px-6 font-semibold text-stone-100 hover:bg-navy-700"
        >
          {copy.certPrint}
        </button>
      </div>

      <article className="relative border-[10px] border-navy-900 bg-[#fffdf8] p-3 print:border-[8px]">
        <div className="border border-brass-500 px-8 py-14 text-center sm:px-16">
          <MuseumMark className="mx-auto h-16 w-16 text-brass-600" />
          <p className="mt-6 text-xs font-semibold tracking-[0.2em] text-brass-600 uppercase rtl:tracking-normal">{siteName}</p>
          <h1 className="mt-4 font-display text-5xl font-semibold text-navy-900 sm:text-6xl">{copy.certTitle}</h1>
          <p className="mt-10 text-lg text-charcoal/80">{copy.certLead}</p>
          <p className="mx-auto mt-4 min-h-[3.5rem] max-w-xl border-b border-sand-400 pb-2 font-display text-4xl text-navy-900 italic">
            {shown || " "}
          </p>
          <p className="mx-auto mt-8 max-w-xl text-lg leading-relaxed text-charcoal">
            {fmt(copy.certBody, { restored: profile.claimedIds.length, earned: profile.chips })}
          </p>
          <div className="mt-14 flex items-end justify-between gap-6 text-sm text-charcoal/80">
            <p>
              {copy.certDate}
              <br />
              <span className="font-mono text-charcoal">{date}</span>
            </p>
            <p className="text-end">
              <span className="font-display text-2xl text-navy-900 italic">Musée 2046</span>
              <br />
              {copy.certSign}
            </p>
          </div>
        </div>
      </article>
      <p className="mt-8 text-center">{back}</p>
    </div>
  );
}
