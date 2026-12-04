import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getDict, isLocale, locales } from "@/i18n/dict";
import { getExhibit, getExhibits, getSalle } from "@/lib/museum";
import { ReadAloud } from "@/components/ReadAloud";
import { ViewTracker } from "@/components/ViewTracker";
import { ShareButtons } from "@/components/ShareButtons";
import { FadingMemory } from "@/components/FadingMemory";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ClassificationBadge, TypeBadge } from "@/components/ClassificationBadge";
import { ExhibitCard } from "@/components/ExhibitCard";
import { Arrow } from "@/components/Arrow";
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
  const img = imageFor(exhibit.id);

  // Précédent / suivant : ordre de la salle (le parcours réel du visiteur)
  const inRoom = all.filter((e) => e.salle === exhibit.salle);
  const pos = inRoom.findIndex((e) => e.id === exhibit.id);
  const prev = inRoom[pos - 1];
  const next = inRoom[pos + 1];
  const number = all.findIndex((e) => e.id === exhibit.id) + 1;
  const related = inRoom.filter((e) => e.id !== exhibit.id).slice(0, 3);
  const roomHref = `/${lang}/salles/${exhibit.salle}`;

  const speech = [
    exhibit.titre[lang],
    `${t.expo.year} ${exhibit.annee}.`,
    exhibit.resume[lang],
    exhibit.histoire[lang],
    `${t.expo.impact}. ${exhibit.impact[lang]}`,
  ].join(" ");

  return (
    <article className="pb-20">
      <ViewTracker id={exhibit.id} />

      <div className="mx-auto max-w-[90rem] px-4 pt-8 sm:px-6 lg:px-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Breadcrumbs
            label={t.expo.breadcrumb}
            items={[
              { href: `/${lang}/salles`, label: t.nav.salles },
              { href: roomHref, label: salle?.nom[lang] ?? "" },
              { label: exhibit.titre[lang] },
            ]}
          />
          <p className="font-mono text-xs text-grey-500" dir="ltr">
            {t.expo.number} {String(number).padStart(3, "0")} / {String(all.length).padStart(3, "0")}
          </p>
        </div>
        <Link
          href={roomHref}
          className="mt-5 inline-flex items-center gap-2 rounded-full border border-sand-400 px-4 py-1.5 text-sm hover:border-navy-900"
        >
          <Arrow back /> {t.expo.backRoom}
        </Link>
      </div>

      {/* En-tête : œuvre + cartel */}
      <header className="mx-auto grid max-w-[90rem] gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:px-10">
        <FadingMemory id={`img-${exhibit.id}`} className="rounded-lg">
          <figure className="overflow-hidden rounded-lg bg-stone-200">
            {img ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={img} alt={exhibit.titre[lang]} width={1280} height={853} fetchPriority="high" className="aspect-[3/2] w-full object-cover" />
            ) : (
              <div className="aspect-[3/2]" />
            )}
          </figure>
        </FadingMemory>
        <div className="flex flex-col justify-center">
          <div className="flex flex-wrap gap-2">
            <ClassificationBadge futur={exhibit.futur} labels={t.expo} />
            <TypeBadge label={exhibit.type === "permanente" ? t.salle.permanente : t.salle.ephemere} />
          </div>
          <h1 className="mt-5 font-display text-4xl leading-[1.05] font-semibold sm:text-6xl">{exhibit.titre[lang]}</h1>
          <p className="mt-3 font-mono text-lg text-museum-blue" dir="ltr">
            {exhibit.annee}
          </p>
          <p className="mt-5 text-lg leading-relaxed text-charcoal/80">{exhibit.resume[lang]}</p>
          <div className="mt-8 rounded-lg border border-stone-200 bg-white p-4">
            <p className="text-xs font-semibold tracking-[0.14em] text-grey-500 uppercase rtl:tracking-normal">{t.expo.audio}</p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <ReadAloud text={speech} lang={lang} labels={{ listen: t.expo.listen, stop: t.expo.stop }} />
              <span className="text-sm text-grey-500">{t.expo.audioHint}</span>
            </div>
            <ShareButtons title={exhibit.titre[lang]} path={"/" + lang + "/expo/" + exhibit.id} lang={lang} />
          </div>
        </div>
      </header>

      {/* Contenu + fiche */}
      <div className="mx-auto grid max-w-[90rem] gap-12 border-t border-stone-200 px-4 py-14 sm:px-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:px-10">
        <div className="max-w-3xl space-y-12">
          <section aria-labelledby="histoire">
            <h2 id="histoire" className="font-display text-3xl font-semibold">
              {t.expo.story}
            </h2>
            <p className="mt-4 text-lg leading-relaxed">{exhibit.histoire[lang]}</p>
          </section>
          <FadingMemory id={`impact-${exhibit.id}`} className="rounded-lg">
            <section aria-labelledby="impact" className="border-s-2 border-brass-500 ps-6">
              <h2 id="impact" className="font-display text-3xl font-semibold">
                {t.expo.impact}
              </h2>
              <p className="mt-4 text-lg leading-relaxed">{exhibit.impact[lang]}</p>
            </section>
          </FadingMemory>
        </div>

        <aside aria-label={t.expo.details} className="h-fit rounded-lg border border-stone-200 bg-stone-200/50 p-6">
          <h2 className="font-display text-xl font-semibold">{t.expo.details}</h2>
          <dl className="mt-4 divide-y divide-sand-400/50 text-sm">
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-grey-500">{t.expo.year}</dt>
              <dd className="font-mono" dir="ltr">
                {exhibit.annee}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="shrink-0 text-grey-500">{t.expo.by}</dt>
              <dd className="text-end font-medium">{exhibit.inventeurs[lang]}</dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-grey-500">{t.expo.hall}</dt>
              <dd className="text-end font-medium">
                <Link href={roomHref} className="text-museum-blue hover:underline">
                  {salle?.nom[lang]}
                </Link>
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-grey-500">{t.expo.type}</dt>
              <dd className="text-end font-medium">
                {exhibit.type === "permanente" ? t.salle.permanente : t.salle.ephemere}
              </dd>
            </div>
          </dl>
          {exhibit.tags.length > 0 && (
            <p className="mt-4 flex flex-wrap gap-2">
              {exhibit.tags.map((tag) => (
                <span key={tag} className="rounded bg-white px-2 py-0.5 font-mono text-xs text-grey-500">
                  #{tag}
                </span>
              ))}
            </p>
          )}
          <p className="mt-6 text-xs leading-relaxed text-grey-500">{t.footer.notice}</p>
        </aside>
      </div>

      {/* Précédent / suivant */}
      <nav aria-label={t.expo.type} className="mx-auto grid max-w-[90rem] gap-4 px-4 sm:grid-cols-2 sm:px-6 lg:px-10">
        {prev ? (
          <Link href={`/${lang}/expo/${prev.id}`} className="group rounded-lg border border-stone-200 bg-white p-5 hover:border-navy-900">
            <span className="flex items-center gap-2 text-xs text-grey-500">
              <Arrow back /> {t.expo.prev} · <span dir="ltr">{prev.annee}</span>
            </span>
            <span className="mt-1 block font-display text-xl font-semibold">{prev.titre[lang]}</span>
          </Link>
        ) : (
          <span className="hidden sm:block" />
        )}
        {next && (
          <Link href={`/${lang}/expo/${next.id}`} className="group rounded-lg border border-stone-200 bg-white p-5 text-end hover:border-navy-900">
            <span className="flex items-center justify-end gap-2 text-xs text-grey-500">
              {t.expo.next} · <span dir="ltr">{next.annee}</span> <Arrow />
            </span>
            <span className="mt-1 block font-display text-xl font-semibold">{next.titre[lang]}</span>
          </Link>
        )}
      </nav>

      {related.length > 0 && (
        <section aria-labelledby="related" className="mx-auto max-w-[90rem] px-4 pt-16 sm:px-6 lg:px-10">
          <h2 id="related" className="font-display text-3xl font-semibold">
            {t.expo.related}
          </h2>
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((e) => (
              <li key={e.id}>
                <ExhibitCard exhibit={e} lang={lang} t={t} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
