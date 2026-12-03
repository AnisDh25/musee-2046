import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getDict, isLocale, locales } from "@/i18n/dict";
import { getExhibit, getExhibits, getSalle } from "@/lib/museum";
import { ReadAloud } from "@/components/ReadAloud";
import { ViewTracker } from "@/components/ViewTracker";
import { FadingMemory } from "@/components/FadingMemory";
import { imageFor } from "@/data/images";

export async function generateStaticParams() {
  const exhibits = await getExhibits();
  return locales.flatMap((lang) => exhibits.map((e) => ({ lang, id: e.id })));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/expo/[id]">): Promise<Metadata> {
  const { lang, id } = await params;
  if (!isLocale(lang)) return {};
  const e = await getExhibit(id);
  return e ? { title: e.titre[lang], description: e.resume[lang] } : {};
}

export default async function ExpoPage({ params }: PageProps<"/[lang]/expo/[id]">) {
  const { lang, id } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang);
  const [exhibit, all] = await Promise.all([getExhibit(id), getExhibits()]);
  if (!exhibit) notFound();
  const salle = await getSalle(exhibit.salle);
  const color = salle?.couleur ?? "#f6c945";
  const img = imageFor(exhibit.id);

  const idx = all.findIndex((e) => e.id === exhibit.id);
  const prev = all[idx - 1];
  const next = all[idx + 1];

  const speech = [
    exhibit.titre[lang],
    `${t.expo.year} ${exhibit.annee}.`,
    exhibit.resume[lang],
    exhibit.histoire[lang],
    `${t.expo.impact}. ${exhibit.impact[lang]}`,
  ].join(" ");

  return (
    <article>
      <ViewTracker id={exhibit.id} />
      <header className="bg-zellige border-b border-white/10" style={{ backgroundColor: `${color}1f` }}>
        <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 md:py-20">
          <nav aria-label="Fil d'Ariane" className="mb-6 text-sm text-brume">
            <ol className="flex flex-wrap gap-2">
              <li>
                <Link href={`/${lang}/salles`} className="hover:text-lune">
                  {t.nav.salles}
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href={`/${lang}/salles/${exhibit.salle}`} className="hover:text-lune">
                  {salle?.icone} {salle?.nom[lang]}
                </Link>
              </li>
            </ol>
          </nav>
          <p className="font-display text-7xl font-bold tabular-nums sm:text-9xl" style={{ color }} dir="ltr">
            {exhibit.annee}
          </p>
          <h1 className="mt-4 font-display text-4xl leading-tight font-bold sm:text-5xl">{exhibit.titre[lang]}</h1>
          <p className="mt-4 max-w-3xl text-xl leading-relaxed text-brume">{exhibit.resume[lang]}</p>
          <div className="mt-8">
            <ReadAloud text={speech} lang={lang} labels={{ listen: t.expo.listen, stop: t.expo.stop }} />
          </div>
        </div>
      </header>

      {img && (
        <FadingMemory id={`img-${exhibit.id}`} className="mx-auto -mt-px max-w-5xl px-4 pt-10 sm:px-6">
          <figure className="overflow-hidden rounded-3xl border border-white/10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img} alt={exhibit.titre[lang]} width={1280} height={720} className="aspect-video w-full object-cover" />
          </figure>
        </FadingMemory>
      )}
      <div className="mx-auto grid max-w-5xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1fr_18rem]">
        <div className="space-y-10">
          <section aria-labelledby="histoire">
            <h2 id="histoire" className="font-display text-2xl font-bold text-lune">
              {t.expo.story}
            </h2>
            <p className="mt-4 text-lg leading-relaxed">{exhibit.histoire[lang]}</p>
          </section>
          <FadingMemory id={`impact-${exhibit.id}`} className="rounded-3xl">
            <section aria-labelledby="impact" className="rounded-3xl border border-lune/30 bg-lune/5 p-6">
              <h2 id="impact" className="font-display text-2xl font-bold text-lune">
                <span aria-hidden="true">🔮 </span>
                {t.expo.impact}
              </h2>
              <p className="mt-3 text-lg leading-relaxed">{exhibit.impact[lang]}</p>
            </section>
          </FadingMemory>
        </div>

        <aside aria-label="Fiche" className="h-fit rounded-3xl border border-white/10 bg-nuit-2 p-6">
          <dl className="space-y-4 text-sm">
            <div>
              <dt className="text-brume">{t.expo.year}</dt>
              <dd className="font-display text-xl font-bold tabular-nums">{exhibit.annee}</dd>
            </div>
            <div>
              <dt className="text-brume">{t.expo.by}</dt>
              <dd className="font-semibold">{exhibit.inventeurs[lang]}</dd>
            </div>
            <div>
              <dt className="text-brume">{t.expo.hall}</dt>
              <dd className="font-semibold">
                {salle?.icone} {salle?.nom[lang]}
              </dd>
            </div>
            <div>
              <dt className="text-brume">{t.expo.type}</dt>
              <dd className="flex flex-wrap gap-2 pt-1">
                <span className="rounded-full bg-white/5 px-2.5 py-1">
                  {exhibit.type === "permanente" ? t.salle.permanente : t.salle.ephemere}
                </span>
                <span
                  className={`rounded-full px-2.5 py-1 ${exhibit.futur ? "bg-carthage/25 text-pink-200" : "bg-sidi/20 text-sky-200"}`}
                >
                  {exhibit.futur ? t.expo.future : t.expo.real}
                </span>
              </dd>
            </div>
            {exhibit.tags.length > 0 && (
              <div>
                <dt className="sr-only">Tags</dt>
                <dd className="flex flex-wrap gap-2">
                  {exhibit.tags.map((tag) => (
                    <span key={tag} className="text-xs text-brume">
                      #{tag}
                    </span>
                  ))}
                </dd>
              </div>
            )}
          </dl>
        </aside>
      </div>

      <nav aria-label="Expositions" className="mx-auto flex max-w-5xl justify-between gap-4 px-4 sm:px-6">
        {prev ? (
          <Link
            href={`/${lang}/expo/${prev.id}`}
            className="max-w-[48%] rounded-2xl border border-white/10 p-4 hover:border-lune"
          >
            <span className="block text-xs text-brume">
              <span aria-hidden="true" className="inline-block rtl:rotate-180">
                ←
              </span>{" "}
              {t.expo.prev} · {prev.annee}
            </span>
            <span className="font-semibold">{prev.titre[lang]}</span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link
            href={`/${lang}/expo/${next.id}`}
            className="max-w-[48%] rounded-2xl border border-white/10 p-4 text-end hover:border-lune"
          >
            <span className="block text-xs text-brume">
              {t.expo.next} · {next.annee}{" "}
              <span aria-hidden="true" className="inline-block rtl:rotate-180">
                →
              </span>
            </span>
            <span className="font-semibold">{next.titre[lang]}</span>
          </Link>
        )}
      </nav>
    </article>
  );
}
