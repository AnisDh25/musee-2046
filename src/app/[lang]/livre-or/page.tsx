import { notFound } from "next/navigation";
import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { getDict, isLocale } from "@/i18n/dict";
import { getLivreOr } from "@/lib/museum";
import { PageHeader } from "@/components/PageHeader";
import { LivreForm } from "@/components/LivreForm";
import { imageFor } from "@/data/images";

export async function generateMetadata({ params }: PageProps<"/[lang]/livre-or">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? { title: getDict(lang).livre.title } : {};
}

export default async function LivrePage({ params }: PageProps<"/[lang]/livre-or">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang);

  return (
    <>
      <PageHeader image={imageFor("page-livre-or")} eyebrow={t.livre.eyebrow} title={t.livre.title} lead={t.livre.lead} />
      <div className="mx-auto grid max-w-[90rem] gap-10 px-4 py-12 sm:px-6 md:grid-cols-[24rem_1fr] lg:gap-16 lg:px-10">
        <div className="md:sticky md:top-28 md:self-start">
          <h2 className="mb-4 font-display text-2xl font-semibold">{t.livre.formTitle}</h2>
          <LivreForm t={t.livre} account={t.compte} lang={lang} />
        </div>
        <section aria-labelledby="recent">
          <h2 id="recent" className="mb-4 font-display text-2xl font-semibold">
            {t.livre.recent}
          </h2>
          <Suspense fallback={<div className="h-40 animate-pulse rounded-lg bg-stone-200" />}>
            <Signatures lang={lang} empty={t.livre.empty} />
          </Suspense>
        </section>
      </div>
    </>
  );
}

async function Signatures({ lang, empty }: { lang: "fr" | "ar"; empty: string }) {
  await connection();
  const signatures = await getLivreOr();
  const fmt = new Intl.DateTimeFormat(lang === "ar" ? "ar-TN" : "fr-FR", { dateStyle: "medium" });
  if (signatures.length === 0) return <p className="text-charcoal/75">{empty}</p>;
  return (
    <ul className="divide-y divide-stone-200 rounded-lg border border-stone-200 bg-white">
      {signatures.map((s) => (
        <li key={s.id} className="flex gap-4 p-5">
          <span
            aria-hidden="true"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-stone-200 font-display text-lg font-semibold text-navy-700"
          >
            {Array.from(s.pseudo.trim())[0]?.toUpperCase() ?? "?"}
          </span>
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-baseline justify-between gap-2">
              <strong className="font-semibold">{s.pseudo}</strong>
              <time dateTime={s.created_at} className="font-mono text-xs text-grey-500">
                {fmt.format(new Date(s.created_at))}
              </time>
            </p>
            <p className="mt-1 leading-relaxed break-words whitespace-pre-line text-charcoal/80">{s.message}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
