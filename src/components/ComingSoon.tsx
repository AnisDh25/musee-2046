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
    <section>
      <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
        <p className="text-5xl" aria-hidden="true">
          🚧
        </p>
        <h1 className="mt-6 font-display text-5xl font-semibold">{title[lang]}</h1>
        <p className="mt-2 inline-block rounded-full bg-stone-200 px-4 py-1 text-sm text-charcoal">{t.soon}</p>
        <p className="mt-6 text-lg text-charcoal/75">{t.soonLead}</p>
        {children}
        <p className="mt-6 text-xs text-grey-500" lang="fr">
          Défi : {owner}
        </p>
        <Link
          href={`/${lang}`}
          className="mt-8 inline-block rounded-full bg-navy-900 px-6 py-3 font-semibold text-stone-100 hover:bg-navy-700"
        >
          {t.backHome}
        </Link>
      </div>
    </section>
  );
}
