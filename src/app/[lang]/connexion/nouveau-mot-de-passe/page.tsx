import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { NewPasswordForm } from "@/components/auth/AuthForms";
import type { Locale } from "@/data/museum";
import { getDict, isLocale } from "@/i18n/dict";
import { getSession } from "@/lib/supabase-server";

export async function generateMetadata({ params }: PageProps<"/[lang]/connexion/nouveau-mot-de-passe">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? { title: getDict(lang).compte.newPwTitle, robots: { index: false } } : {};
}

async function Form({ lang }: { lang: Locale }) {
  const t = getDict(lang).compte;
  const session = await getSession();
  if (session) return <NewPasswordForm lang={lang} copy={t} />;
  return (
    <p className="rounded-md bg-[#f7e3e1] px-4 py-3 text-sm text-[#8a2a22]">
      {t.newPwExpired}{" "}
      <Link href={`/${lang}/connexion`} className="underline">
        {t.backToLogin}
      </Link>
    </p>
  );
}

export default async function NouveauMotDePassePage({ params }: PageProps<"/[lang]/connexion/nouveau-mot-de-passe">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang).compte;
  return (
    <AuthShell eyebrow={t.loginEyebrow} title={t.newPwTitle}>
      <Suspense fallback={<div className="h-48 animate-pulse rounded-lg bg-stone-200 motion-reduce:animate-none" />}>
        <Form lang={lang} />
      </Suspense>
    </AuthShell>
  );
}
