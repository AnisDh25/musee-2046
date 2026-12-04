"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState, type FormEvent } from "react";
import { mettreAJourProfil, supprimerMonCompte, type FormState } from "@/app/compte-actions";
import { AVATARS } from "@/data/avatars";
import type { Locale } from "@/data/museum";
import type { Dict } from "@/i18n/dict";
import { syncProgress, syncPurchases } from "@/lib/account-sync";
import { getBrowserSupabase } from "@/lib/supabase-browser";
import { useWallet } from "../Boutique";
import { BadgeArt } from "../BoutiqueArt";
import { fieldClass, Notice } from "./AuthForms";

type Copy = Dict["compte"];
const idle: FormState = { status: "idle" };
const card = "rounded-lg border border-stone-200 bg-white p-6 sm:p-8";
const h2 = "font-display text-2xl font-semibold text-navy-900";
const btn = "inline-flex min-h-11 items-center justify-center rounded-full bg-navy-900 px-6 font-semibold text-stone-100 hover:bg-navy-700 disabled:opacity-60";
const btnGhost = "inline-flex min-h-11 items-center justify-center rounded-full border border-sand-400 px-6 font-semibold text-charcoal hover:border-navy-900";

export function IdentityForm({ lang, copy, name, avatar }: { lang: Locale; copy: Copy; name: string; avatar: string }) {
  const [state, action, pending] = useActionState(mettreAJourProfil, idle);
  const [choice, setChoice] = useState(avatar);
  return (
    <form action={action} className={card}>
      <input type="hidden" name="lang" value={lang} />
      <h2 className={h2}>{copy.identity}</h2>
      <label htmlFor="displayName" className="mt-6 block text-sm font-semibold text-charcoal">
        {copy.displayName}
      </label>
      <input id="displayName" name="displayName" defaultValue={name} required maxLength={40} className={fieldClass} />
      <p className="mt-1.5 text-xs text-grey-500">{copy.displayNameHint}</p>
      <fieldset className="mt-6">
        <legend className="text-sm font-semibold text-charcoal">{copy.avatar}</legend>
        <div className="mt-3 flex flex-wrap gap-3">
          {AVATARS.map((a) => (
            <label key={a} className="cursor-pointer">
              <input type="radio" name="avatar" value={a} checked={choice === a} onChange={() => setChoice(a)} className="peer sr-only" />
              <span className="block rounded-full ring-2 ring-transparent ring-offset-2 peer-checked:ring-brass-500 peer-focus-visible:ring-museum-blue">
                <BadgeArt variant={a} className="h-14 w-14" />
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-6 space-y-4">
        <Notice state={state} copy={copy} />
        <button type="submit" disabled={pending} className={btn}>
          {copy.save}
        </button>
      </div>
    </form>
  );
}

export function ChipsPanel({ copy }: { copy: Copy }) {
  const { profile, earned, spent, balance } = useWallet();
  const [synced, setSynced] = useState(false);
  useEffect(() => {
    void (async () => {
      if (await syncProgress()) {
        await syncPurchases();
        setSynced(true);
      }
    })();
  }, []);
  const stats = [
    [copy.balance, balance],
    [copy.earned, earned],
    [copy.spent, spent],
    [copy.restored, profile.claimedIds.length],
    [copy.stages, profile.claimedEscapeStages.length],
  ] as const;
  return (
    <section className={card} aria-labelledby="chips-title">
      <h2 id="chips-title" className={h2}>
        {copy.chipsTitle}
      </h2>
      <dl className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-5">
        {stats.map(([label, value], i) => (
          <div key={label} className={i === 0 ? "col-span-2 rounded-md bg-navy-900 p-4 text-stone-100 sm:col-span-1" : "rounded-md bg-stone-100 p-4"}>
            <dt className={`text-xs ${i === 0 ? "text-stone-200" : "text-charcoal/70"}`}>{label}</dt>
            <dd className={`mt-1 font-mono text-3xl ${i === 0 ? "text-brass-500" : "text-navy-900"}`}>{value}</dd>
          </div>
        ))}
      </dl>
      <p role="status" className="mt-4 text-sm text-[#2f5a3d]">
        {synced ? `✓ ${copy.synced}` : ""}
      </p>
    </section>
  );
}

type Factor = { id: string; status: string; friendly_name?: string };

export function SecurityPanel({ copy, required }: { copy: Copy; required: boolean }) {
  const router = useRouter();
  const [factors, setFactors] = useState<Factor[] | null>(null);
  const [enroll, setEnroll] = useState<{ id: string; qr: string; secret: string } | null>(null);
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const db = getBrowserSupabase();

  async function refresh() {
    const { data } = await db.auth.mfa.listFactors();
    setFactors((data?.all ?? []) as Factor[]);
  }
  useEffect(() => {
    getBrowserSupabase()
      .auth.mfa.listFactors()
      .then(({ data }) => setFactors((data?.all ?? []) as Factor[]));
  }, []);

  const verified = factors?.find((f) => f.status === "verified");

  async function start() {
    setBusy(true);
    setMsg(null);
    // Nettoie une tentative précédente non confirmée.
    for (const f of factors ?? []) if (f.status !== "verified") await db.auth.mfa.unenroll({ factorId: f.id });
    const { data, error } = await db.auth.mfa.enroll({ factorType: "totp", friendlyName: `Musée 2046 ${new Date().toISOString().slice(0, 10)}` });
    setBusy(false);
    if (error || !data) return setMsg({ ok: false, text: copy.errGeneric });
    setEnroll({ id: data.id, qr: data.totp.qr_code, secret: data.totp.secret });
  }

  async function confirm(e: FormEvent) {
    e.preventDefault();
    if (!enroll || busy) return;
    setBusy(true);
    const { error } = await db.auth.mfa.challengeAndVerify({ factorId: enroll.id, code: code.replace(/\s/g, "") });
    setBusy(false);
    if (error) return setMsg({ ok: false, text: copy.errCode });
    setEnroll(null);
    setCode("");
    setMsg({ ok: true, text: copy.mfaEnabledMsg });
    await refresh();
    router.refresh();
  }

  async function disable(e: FormEvent) {
    e.preventDefault();
    if (!verified || busy) return;
    setBusy(true);
    // Un code récent est exigé : la session passe en aal2 avant la suppression du facteur.
    const v = await db.auth.mfa.challengeAndVerify({ factorId: verified.id, code: code.replace(/\s/g, "") });
    if (v.error) {
      setBusy(false);
      return setMsg({ ok: false, text: copy.errCode });
    }
    const { error } = await db.auth.mfa.unenroll({ factorId: verified.id });
    setBusy(false);
    if (error) return setMsg({ ok: false, text: copy.errGeneric });
    setCode("");
    setMsg({ ok: true, text: copy.mfaDisabledMsg });
    await refresh();
    router.refresh();
  }

  const codeInput = (
    <div>
      <label htmlFor="mfa-code" className="text-sm font-semibold text-charcoal">
        {copy.code}
      </label>
      <input
        id="mfa-code"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        required
        dir="ltr"
        className={`${fieldClass} max-w-48 font-mono text-lg tracking-[0.3em]`}
      />
    </div>
  );

  return (
    <section id="securite" className={`${card} scroll-mt-24`} aria-labelledby="sec-title">
      <h2 id="sec-title" className={h2}>
        {copy.securityTitle}
      </h2>
      {required && !verified && (
        <p role="alert" className="mt-4 rounded-md bg-[#fbf1dc] px-4 py-3 text-sm text-[#6b4d12]">
          {copy.mfaRequired}
        </p>
      )}
      <p className="mt-4 flex items-center gap-2 font-semibold">
        <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${verified ? "bg-[#2f7a45]" : "bg-sand-400"}`} />
        {factors === null ? "…" : verified ? copy.mfaOn : copy.mfaOff}
      </p>
      {!verified && factors !== null && !enroll && (
        <>
          <p className="mt-2 text-sm text-charcoal/75">{copy.mfaRecommended}</p>
          <button type="button" onClick={start} disabled={busy} className={`${btn} mt-5`}>
            {copy.mfaEnable}
          </button>
        </>
      )}
      {enroll && (
        <form onSubmit={confirm} className="mt-5 space-y-5">
          <p className="text-sm leading-relaxed text-charcoal/80">{copy.mfaScan}</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={enroll.qr} alt="QR code" width={180} height={180} className="rounded border border-stone-200 bg-white p-2" />
          <p className="text-sm">
            {copy.mfaSecret}{" "}
            <code dir="ltr" className="rounded bg-stone-200 px-2 py-1 font-mono text-xs break-all select-all">
              {enroll.secret}
            </code>
          </p>
          {codeInput}
          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={busy} className={btn}>
              {copy.mfaConfirm}
            </button>
            <button type="button" onClick={() => setEnroll(null)} className={btnGhost}>
              {copy.cancel}
            </button>
          </div>
        </form>
      )}
      {verified && (
        <form onSubmit={disable} className="mt-5 space-y-4 border-t border-stone-200 pt-5">
          {codeInput}
          <button type="submit" disabled={busy} className={btnGhost}>
            {copy.mfaDisable}
          </button>
        </form>
      )}
      {msg && (
        <p role={msg.ok ? "status" : "alert"} className={`mt-4 rounded-md px-4 py-3 text-sm ${msg.ok ? "bg-[#e3efe6] text-[#24492f]" : "bg-[#f7e3e1] text-[#8a2a22]"}`}>
          {msg.text}
        </p>
      )}
    </section>
  );
}

export function DangerZone({ lang, copy }: { lang: Locale; copy: Copy }) {
  const [state, action, pending] = useActionState(supprimerMonCompte, idle);
  const [typed, setTyped] = useState("");
  return (
    <form action={action} className="rounded-lg border border-[#e2b8b3] bg-[#fdf6f5] p-6 sm:p-8">
      <input type="hidden" name="lang" value={lang} />
      <h2 className="font-display text-2xl font-semibold text-[#8a2a22]">{copy.dangerTitle}</h2>
      <p className="mt-3 text-sm leading-relaxed text-charcoal/80">{copy.dangerLead}</p>
      <label htmlFor="confirm" className="mt-5 block text-sm font-semibold text-charcoal">
        {copy.dangerConfirm}
      </label>
      <input id="confirm" name="confirm" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" dir="ltr" className={`${fieldClass} max-w-xs`} />
      <div className="mt-5 space-y-4">
        <Notice state={state} copy={copy} />
        <button
          type="submit"
          disabled={pending || typed.trim().toUpperCase() !== copy.dangerWord}
          className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#8a2a22] px-6 font-semibold text-white hover:bg-[#6f211b] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {copy.dangerButton}
        </button>
      </div>
    </form>
  );
}
