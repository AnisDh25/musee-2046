"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import {
  creerCompte,
  motDePasseOublie,
  nouveauMotDePasse,
  seConnecter,
  verifierCode,
  type FormState,
} from "@/app/compte-actions";
import type { Locale } from "@/data/museum";
import type { Dict } from "@/i18n/dict";

type Copy = Dict["compte"];
const idle: FormState = { status: "idle" };

export const fieldClass =
  "mt-2 block w-full rounded-md border border-sand-400 bg-white px-4 py-3 text-charcoal placeholder:text-grey-500 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-museum-blue";
export const primaryBtn =
  "inline-flex min-h-12 w-full items-center justify-center rounded-full bg-navy-900 px-7 font-semibold text-stone-100 hover:bg-navy-700 disabled:opacity-60";

export function Notice({ state, copy }: { state: FormState; copy: Copy }) {
  if (state.status === "idle" || !state.message) return <p role="status" aria-live="polite" className="sr-only" />;
  const text = (copy as Record<string, string>)[state.message] ?? copy.errGeneric;
  return (
    <p
      role={state.status === "error" ? "alert" : "status"}
      aria-live="polite"
      className={`rounded-md px-4 py-3 text-sm ${state.status === "error" ? "bg-[#f7e3e1] text-[#8a2a22]" : "bg-[#e3efe6] text-[#24492f]"}`}
    >
      {text}
    </p>
  );
}

function Field(props: { label: string; name: string; type?: string; hint?: string; autoComplete?: string; minLength?: number; maxLength?: number; inputMode?: "numeric" }) {
  const id = `f-${props.name}`;
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-charcoal">
        {props.label}
      </label>
      <input
        id={id}
        name={props.name}
        type={props.type ?? "text"}
        required
        autoComplete={props.autoComplete}
        minLength={props.minLength}
        maxLength={props.maxLength}
        inputMode={props.inputMode}
        aria-describedby={props.hint ? `${id}-hint` : undefined}
        className={fieldClass}
        dir={props.type === "email" || props.type === "password" || props.inputMode ? "ltr" : undefined}
      />
      {props.hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-grey-500">
          {props.hint}
        </p>
      )}
    </div>
  );
}

const Hidden = ({ lang, suite }: { lang: Locale; suite?: string }) => (
  <>
    <input type="hidden" name="lang" value={lang} />
    {suite && <input type="hidden" name="suite" value={suite} />}
  </>
);

export function LoginPanel({
  lang,
  copy,
  suite,
  linkExpired,
  signup: startOnSignup,
}: {
  lang: Locale;
  copy: Copy;
  suite?: string;
  linkExpired?: boolean;
  signup?: boolean;
}) {
  const [tab, setTab] = useState<"login" | "signup" | "forgot">(startOnSignup ? "signup" : "login");
  const [loginState, login, loggingIn] = useActionState(seConnecter, linkExpired ? ({ status: "error", message: "newPwExpired" } as FormState) : idle);
  const [signupState, signup, signingUp] = useActionState(creerCompte, idle);
  const [forgotState, forgot, sending] = useActionState(motDePasseOublie, idle);

  return (
    <div className="rounded-lg border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
      {tab !== "forgot" && (
        <div role="tablist" aria-label={copy.account} className="mb-7 grid grid-cols-2 rounded-full bg-stone-200 p-1">
          {(["login", "signup"] as const).map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={`min-h-11 rounded-full text-sm font-semibold transition ${tab === t ? "bg-navy-900 text-stone-100" : "text-charcoal hover:text-navy-900"}`}
            >
              {t === "login" ? copy.tabLogin : copy.tabSignup}
            </button>
          ))}
        </div>
      )}

      {tab === "login" && (
        <form action={login} className="space-y-5">
          <Hidden lang={lang} suite={suite} />
          <Field label={copy.email} name="email" type="email" autoComplete="email" maxLength={200} />
          <Field label={copy.password} name="password" type="password" autoComplete="current-password" maxLength={200} />
          <Notice state={loginState} copy={copy} />
          <button type="submit" disabled={loggingIn} className={primaryBtn}>
            {copy.submitLogin}
          </button>
          <button type="button" onClick={() => setTab("forgot")} className="text-sm text-museum-blue underline underline-offset-4 hover:text-navy-900">
            {copy.forgot}
          </button>
        </form>
      )}

      {tab === "signup" && (
        <form action={signup} className="space-y-5">
          <Hidden lang={lang} suite={suite} />
          <Field label={copy.displayName} name="displayName" autoComplete="nickname" maxLength={40} hint={copy.displayNameHint} />
          <Field label={copy.email} name="email" type="email" autoComplete="email" maxLength={200} />
          <Field label={copy.password} name="password" type="password" autoComplete="new-password" minLength={8} maxLength={200} hint={copy.passwordHint} />
          <Notice state={signupState} copy={copy} />
          <button type="submit" disabled={signingUp} className={primaryBtn}>
            {copy.submitSignup}
          </button>
        </form>
      )}

      {tab === "forgot" && (
        <form action={forgot} className="space-y-5">
          <Hidden lang={lang} />
          <h2 className="font-display text-2xl font-semibold text-navy-900">{copy.forgotTitle}</h2>
          <p className="text-sm text-charcoal/75">{copy.forgotLead}</p>
          <Field label={copy.email} name="email" type="email" autoComplete="email" maxLength={200} />
          <Notice state={forgotState} copy={copy} />
          <button type="submit" disabled={sending} className={primaryBtn}>
            {copy.forgotSubmit}
          </button>
          <button type="button" onClick={() => setTab("login")} className="text-sm text-museum-blue underline underline-offset-4 hover:text-navy-900">
            {copy.backToLogin}
          </button>
        </form>
      )}

      <p className="mt-7 border-t border-stone-200 pt-5 text-xs leading-relaxed text-grey-500">
        {copy.privacy}{" "}
        <Link href={`/${lang}/confidentialite`} className="text-museum-blue underline underline-offset-2">
          {copy.privacyLink}
        </Link>
      </p>
    </div>
  );
}

export function NewPasswordForm({ lang, copy }: { lang: Locale; copy: Copy }) {
  const [state, action, pending] = useActionState(nouveauMotDePasse, idle);
  return (
    <form action={action} className="space-y-5 rounded-lg border border-stone-200 bg-white p-6 sm:p-8">
      <Hidden lang={lang} />
      <Field label={copy.password} name="password" type="password" autoComplete="new-password" minLength={8} maxLength={200} hint={copy.passwordHint} />
      <Notice state={state} copy={copy} />
      <button type="submit" disabled={pending} className={primaryBtn}>
        {copy.newPwSubmit}
      </button>
    </form>
  );
}

export function MfaVerifyForm({ lang, copy, suite }: { lang: Locale; copy: Copy; suite?: string }) {
  const [state, action, pending] = useActionState(verifierCode, idle);
  return (
    <form action={action} className="space-y-5 rounded-lg border border-stone-200 bg-white p-6 sm:p-8">
      <Hidden lang={lang} suite={suite} />
      <Field label={copy.code} name="code" autoComplete="one-time-code" inputMode="numeric" maxLength={6} minLength={6} />
      <Notice state={state} copy={copy} />
      <button type="submit" disabled={pending} className={primaryBtn}>
        {copy.verify}
      </button>
    </form>
  );
}
