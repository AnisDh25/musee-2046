import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getDict, isLocale } from "@/i18n/dict";
import { getExhibits, getSalles } from "@/lib/museum";
import { PageHeader } from "@/components/PageHeader";
import { FadingMemory } from "@/components/FadingMemory";

export async function generateMetadata({ params }: PageProps<"/[lang]/salles">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? { title: getDict(lang).nav.salles } : {};
}

export default async function SallesPage({ params }: PageProps<"/[lang]/salles">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang);
  const [salles, exhibits] = await Promise.all([getSalles(), getExhibits()]);

  return (
    <>
      <PageHeader title={t.nav.salles} lead={t.home.fadingHint} />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <ul className="grid gap-6 md:grid-cols-2">
          {salles.map((s) => {
            const list = exhibits.filter((e) => e.salle === s.slug);
            return (
              <li key={s.slug}>
                <FadingMemory id={`salle-${s.slug}`} className="h-full rounded-3xl">
                  <Link
                    href={`/${lang}/salles/${s.slug}`}
                    className="group flex h-full flex-col gap-4 rounded-3xl border border-white/10 bg-nuit-2 p-7 transition hover:border-lune/60"
                  >
                    <div className="flex items-center gap-4">
                      <span
                        className="grid h-14 w-14 place-items-center rounded-2xl text-3xl"
                        style={{ backgroundColor: `${s.couleur}33` }}
                        aria-hidden="true"
                      >
                        {s.icone}
                      </span>
                      <div>
                        <h2 className="font-display text-2xl font-bold group-hover:text-lune">{s.nom[lang]}</h2>
                        <p className="text-sm" style={{ color: s.couleur }}>
                          {list.length} {t.salle.count}
                        </p>
                      </div>
                    </div>
                    <p className="text-brume">{s.description[lang]}</p>
                    <p className="mt-auto flex flex-wrap gap-2 text-xs text-brume" dir="ltr">
                      {list.map((e) => (
                        <span key={e.id} className="rounded-full bg-white/5 px-2 py-1 tabular-nums">
                          {e.annee}
                        </span>
                      ))}
                    </p>
                  </Link>
                </FadingMemory>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}
