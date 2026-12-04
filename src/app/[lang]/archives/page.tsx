import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDict, isLocale } from "@/i18n/dict";
import { escapeDict } from "@/data/escape";
import { EscapeGame } from "@/components/escape/EscapeGame";

// Cyber Escape Challenge « La route des souvenirs » — Salle des Archives Corrompues.
export async function generateMetadata({ params }: PageProps<"/[lang]/archives">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = escapeDict[lang];
  return { title: `${t.badge} — ${t.title}`, description: t.lead };
}

export default async function Page({ params }: PageProps<"/[lang]/archives">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <EscapeGame lang={lang} account={getDict(lang).compte} />;
}
