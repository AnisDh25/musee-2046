import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getDict, isLocale } from "@/i18n/dict";
import { getLivreOr } from "@/lib/museum";
import { PageHeader } from "@/components/PageHeader";
import { LivreForm } from "@/components/LivreForm";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/[lang]/livre-or">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? { title: getDict(lang).livre.title } : {};
}

export default async function LivrePage({ params }: PageProps<"/[lang]/livre-or">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang);
  const signatures = await getLivreOr();
  const fmt = new Intl.DateTimeFormat(lang === "ar" ? "ar-TN" : "fr-FR", { dateStyle: "medium", timeStyle: "short" });

  return (
    <>
      <PageHeader title={t.livre.title} lead={t.livre.lead} />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[22rem_1fr]">
        <div>
          <LivreForm t={t.livre} lang={lang} />
        </div>
        <section aria-label={t.livre.title}>
          {signatures.length === 0 ? (
            <p className="text-brume">{t.livre.empty}</p>
          ) : (
            <ul className="space-y-4">
              {signatures.map((s) => (
                <li key={s.id} className="rounded-3xl border border-white/10 bg-nuit-2 p-5">
                  <p className="leading-relaxed whitespace-pre-line">{s.message}</p>
                  <p className="mt-3 text-sm text-brume">
                    — <strong className="text-lune">{s.pseudo}</strong> ·{" "}
                    <time dateTime={s.created_at}>{fmt.format(new Date(s.created_at))}</time>
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
