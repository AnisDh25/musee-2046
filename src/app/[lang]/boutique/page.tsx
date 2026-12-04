import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Boutique, BoutiqueBalance } from "@/components/Boutique";
import { PageHeader } from "@/components/PageHeader";
import { imageFor } from "@/data/images";
import { getDict, isLocale } from "@/i18n/dict";

export async function generateMetadata({ params }: PageProps<"/[lang]/boutique">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? { title: getDict(lang).nav.boutique, description: getDict(lang).boutique.lead } : {};
}

export default async function BoutiquePage({ params }: PageProps<"/[lang]/boutique">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang);

  return (
    <>
      <PageHeader
        dark
        image={imageFor("boutique-hero") ?? imageFor("salle-tunisie")}
        eyebrow={t.boutique.eyebrow}
        title={t.boutique.title}
        lead={t.boutique.lead}
      >
        <BoutiqueBalance copy={t.boutique} />
      </PageHeader>
      <Boutique lang={lang} copy={t.boutique} account={t.compte} />
    </>
  );
}
