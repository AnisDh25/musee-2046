import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/dict";
import { StatsDashboard } from "@/components/StatsDashboard";

export async function generateMetadata({ params }: PageProps<"/[lang]/frequentation">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang)
    ? { title: lang === "fr" ? "Statistiques de fréquentation" : "إحصائيات الزيارات", robots: { index: false, follow: false } }
    : {};
}

export default async function Page({ params }: PageProps<"/[lang]/frequentation">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <StatsDashboard lang={lang} />;
}
