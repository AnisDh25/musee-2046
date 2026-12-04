import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { MfaVerifyForm } from "@/components/auth/AuthForms";
import type { Locale } from "@/data/museum";
import { getDict, isLocale } from "@/i18n/dict";
import { safePath } from "@/lib/safe-path";
import { getSession } from "@/lib/supabase-server";

export async function generateMetadata({ params }: PageProps<"/[lang]/connexion/verification">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? { title: getDict(lang).compte.mfaTitle, robots: { index: false } } : {};
}

type SP = Promise<Record<string, string | string[] | undefined>>;

async function Form({ lang, searchParams }: { lang: Locale; searchParams: SP }) {
  const sp = await searchParams;
  const suite = safePath(sp.suite, "") || undefined;
  const session = await getSession();
  if (!session) redirect(`/${lang}/connexion`);
  if (!session.mfaEnabled || session.aal === "aal2") redirect(suite ?? `/${lang}/profil`);
  return <MfaVerifyForm lang={lang} copy={getDict(lang).compte} suite={suite} />;
}

export default async function VerificationPage({ params, searchParams }: PageProps<"/[lang]/connexion/verification">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang).compte;
  return (
    <AuthShell eyebrow={t.loginEyebrow} title={t.mfaTitle} lead={t.mfaLead}>
      <Suspense fallback={<div className="h-48 animate-pulse rounded-lg bg-stone-200 motion-reduce:animate-none" />}>
        <Form lang={lang} searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}
