import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { getDict, isLocale } from "@/i18n/dict";

/**
 * Page provisoire pour une salle réservée à un défi.
 * Le ou la coéquipier·e remplace simplement le page.tsx correspondant.
 */
export async function ComingSoon({
  params,
  title,
  owner,
  children,
}: {
  params: Promise<{ lang: string }>;
  title: { fr: string; ar: string };
  owner: string;
  children?: ReactNode;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang);
  return (
    <section className="bg-zellige">
      <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
        <p className="text-5xl" aria-hidden="true">
          🚧
        </p>
        <h1 className="mt-6 font-display text-4xl font-bold">{title[lang]}</h1>
        <p className="mt-2 inline-block rounded-full bg-lune/15 px-4 py-1 text-sm text-lune">{t.soon}</p>
        <p className="mt-6 text-lg text-brume">{t.soonLead}</p>
        {children}
        <p className="mt-6 text-xs text-brume/70" lang="fr">
          Défi : {owner}
        </p>
        <Link
          href={`/${lang}`}
          className="mt-8 inline-block rounded-full bg-lune px-6 py-3 font-bold text-nuit hover:brightness-110"
        >
          {t.backHome}
        </Link>
      </div>
    </section>
  );
}
