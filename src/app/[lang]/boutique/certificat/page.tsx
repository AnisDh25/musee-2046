import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Certificate } from "@/components/Certificate";
import { getDict, isLocale } from "@/i18n/dict";

export async function generateMetadata({ params }: PageProps<"/[lang]/boutique/certificat">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? { title: getDict(lang).boutique.certTitle, robots: { index: false } } : {};
}

export default async function CertificatPage({ params }: PageProps<"/[lang]/boutique/certificat">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <Certificate lang={lang} copy={getDict(lang).boutique} siteName={getDict(lang).siteName} />;
}
