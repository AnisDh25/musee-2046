import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getDict, isLocale } from "@/i18n/dict";
import { getExhibits, getVisites } from "@/lib/museum";
import { PageHeader } from "@/components/PageHeader";

export async function generateMetadata({ params }: PageProps<"/[lang]/visites">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? { title: getDict(lang).visites.title } : {};
}

export default async function VisitesPage({ params }: PageProps<"/[lang]/visites">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang);
  const [visites, exhibits] = await Promise.all([getVisites(), getExhibits()]);
  const byId = new Map(exhibits.map((e) => [e.id, e]));

  return (
    <>
      <PageHeader title={t.visites.title} lead={t.visites.lead} />
      <ul className="mx-auto grid max-w-7xl gap-6 px-4 py-12 sm:px-6 lg:grid-cols-3">
        {visites.map((v) => (
          <li key={v.slug} className="flex flex-col rounded-3xl border border-white/10 bg-nuit-2 p-7">
            <h2 className="font-display text-2xl font-bold text-lune">{v.titre[lang]}</h2>
            <p className="mt-2 text-brume">{v.description[lang]}</p>
            <ol className="mt-6 space-y-3 border-s-2 border-lune/40 ps-5">
              {v.etapes.map((id) => {
                const e = byId.get(id);
                return e ? (
                  <li key={id} className="relative">
                    <span
                      aria-hidden="true"
                      className="absolute -start-[1.72rem] top-1.5 h-3 w-3 rounded-full bg-lune"
                    />
                    <span className="me-2 font-bold tabular-nums">{e.annee}</span>
                    {e.titre[lang]}
                  </li>
                ) : null;
              })}
            </ol>
            <p className="mt-4 text-sm text-brume">
              {v.etapes.length} {t.visites.steps}
            </p>
            <Link
              href={`/${lang}/visites/${v.slug}`}
              className="mt-6 self-start rounded-full bg-lune px-5 py-2.5 font-bold text-nuit hover:brightness-110"
            >
              {t.visites.start}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
