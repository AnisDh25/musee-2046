import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDict, isLocale } from "@/i18n/dict";
import { DetectiveApp } from "@/components/detective/DetectiveApp";

// Data Detective : vérifier d'où vient chaque chiffre du musée, détecter les anomalies, simuler puis décider.
export async function generateMetadata({ params }: PageProps<"/[lang]/detective">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDict(lang).detective;
  return { title: t.title, description: t.lead };
}

export default async function Page({ params }: PageProps<"/[lang]/detective">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang).detective;
  return (
    <>
      <section className="border-b border-stone-200 bg-stone-100">
        <div className="mx-auto max-w-[90rem] px-4 py-12 sm:px-6 lg:px-10">
          <p className="eyebrow text-museum-blue">{t.eyebrow}</p>
          <h1 className="mt-2 font-display text-4xl font-semibold sm:text-5xl">{t.title}</h1>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-charcoal/80">{t.lead}</p>
        </div>
      </section>
      <DetectiveApp t={t} lang={lang} />
    </>
  );
}
