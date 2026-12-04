import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginPanel } from "@/components/auth/AuthForms";
import type { Locale } from "@/data/museum";
import { getDict, isLocale } from "@/i18n/dict";
import { safePath } from "@/lib/safe-path";
import { getSession } from "@/lib/supabase-server";

export async function generateMetadata({ params }: PageProps<"/[lang]/connexion">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? { title: getDict(lang).compte.loginTitle, robots: { index: false } } : {};
}

type SP = Promise<Record<string, string | string[] | undefined>>;

async function Panel({ lang, searchParams }: { lang: Locale; searchParams: SP }) {
  const sp = await searchParams;
  const suite = safePath(sp.suite, "") || undefined;
  const session = await getSession();
  if (session && (!session.mfaEnabled || session.aal === "aal2")) redirect(suite ?? `/${lang}/profil`);
  return <LoginPanel lang={lang} copy={getDict(lang).compte} suite={suite} linkExpired={sp.lien === "expire"} signup={sp.mode === "inscription"} />;
}

export default async function ConnexionPage({ params, searchParams }: PageProps<"/[lang]/connexion">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang).compte;
  return (
    <AuthShell eyebrow={t.loginEyebrow} title={t.loginTitle} lead={t.loginLead}>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-lg bg-stone-200 motion-reduce:animate-none" />}>
        <Panel lang={lang} searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}
