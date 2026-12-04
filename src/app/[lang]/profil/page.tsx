import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { OwnedItems } from "@/components/Boutique";
import { BadgeArt } from "@/components/BoutiqueArt";
import { McpAccessPanel } from "@/components/auth/McpAccessPanel";
import { ChipsPanel, DangerZone, IdentityForm, SecurityPanel } from "@/components/auth/ProfileSections";
import type { Locale } from "@/data/museum";
import { getDict, isLocale } from "@/i18n/dict";
import { latestRequest, toEtat } from "@/lib/mcp-tokens";
import { SITE_URL } from "@/lib/site";
import { getAdminSupabase, requireUser } from "@/lib/supabase-server";

export async function generateMetadata({ params }: PageProps<"/[lang]/profil">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? { title: getDict(lang).compte.profileTitle, robots: { index: false } } : {};
}

type SP = Promise<Record<string, string | string[] | undefined>>;

async function Profile({ lang, searchParams }: { lang: Locale; searchParams: SP }) {
  const [session, sp] = await Promise.all([requireUser(lang, `/${lang}/profil`), searchParams]);
  const t = getDict(lang);
  const c = t.compte;
  const [{ data: messages }, mcpRequest] = await Promise.all([
    getAdminSupabase()
      .from("livre_or")
      .select("id, message, created_at, masque")
      .eq("user_id", session.user.id)
      .order("created_at", { ascending: false })
      .limit(20),
    latestRequest(session.user.id),
  ]);
  const fmt = new Intl.DateTimeFormat(lang === "ar" ? "ar-TN" : "fr-FR", { dateStyle: "long" });

  return (
    <>
      <section className="dark-zone">
        <div className="mx-auto flex max-w-[90rem] flex-wrap items-center gap-6 px-4 py-14 sm:px-6 lg:px-10">
          <BadgeArt variant={session.profile.avatar ?? "explorateur"} className="h-24 w-24 shrink-0" />
          <div>
            <p className="eyebrow mb-3 text-brass-500">{c.loginEyebrow}</p>
            <h1 className="font-display text-4xl font-semibold text-white sm:text-5xl">{session.profile.display_name}</h1>
            <p className="mt-2 text-sm text-stone-200/80">
              <span dir="ltr">{session.user.email}</span> · {c.memberSince} {fmt.format(new Date(session.profile.created_at))}
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-[90rem] gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:px-10">
        <div className="space-y-8">
          <ChipsPanel copy={c} />
          <section className="rounded-lg border border-stone-200 bg-white p-6 sm:p-8" aria-labelledby="souvenirs-title">
            <h2 id="souvenirs-title" className="mb-6 font-display text-2xl font-semibold text-navy-900">
              {c.purchasesTitle}
            </h2>
            <OwnedItems lang={lang} copy={t.boutique} empty={c.purchasesEmpty} shopLabel={c.toShop} />
          </section>
          <section className="rounded-lg border border-stone-200 bg-white p-6 sm:p-8" aria-labelledby="messages-title">
            <h2 id="messages-title" className="font-display text-2xl font-semibold text-navy-900">
              {c.messagesTitle}
            </h2>
            {messages?.length ? (
              <ul className="mt-5 divide-y divide-stone-200">
                {messages.map((m) => (
                  <li key={m.id} className="py-4">
                    <p className="leading-relaxed text-charcoal">{m.message}</p>
                    <p className="mt-1 text-xs text-grey-500">
                      {fmt.format(new Date(m.created_at))}
                      {m.masque && <span className="ms-2 rounded bg-[#fbf1dc] px-2 py-0.5 text-[#6b4d12]">{c.hiddenByModeration}</span>}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-charcoal/75">{c.messagesEmpty}</p>
            )}
          </section>
        </div>
        <aside className="space-y-8">
          <IdentityForm lang={lang} copy={c} name={session.profile.display_name} avatar={session.profile.avatar ?? "explorateur"} />
          <SecurityPanel copy={c} required={sp.mfa === "requis" || session.profile.role === "admin"} />
          <McpAccessPanel lang={lang} copy={c} initial={toEtat(mcpRequest)} endpoint={`${SITE_URL}/api/mcp`} />
          <DangerZone lang={lang} copy={c} />
        </aside>
      </div>
    </>
  );
}

export default async function ProfilPage({ params, searchParams }: PageProps<"/[lang]/profil">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <Suspense fallback={<div className="mx-auto h-[60vh] max-w-[90rem] animate-pulse bg-stone-200 motion-reduce:animate-none" />}>
      <Profile lang={lang} searchParams={searchParams} />
    </Suspense>
  );
}
