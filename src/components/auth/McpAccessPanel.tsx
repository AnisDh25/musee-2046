"use client";

import { useState, useTransition, type FormEvent } from "react";
import {
  demanderJetonMcp,
  recupererJetonMcp,
  revoquerMonJetonMcp,
  type JetonResult,
  type MesJetonsEtat,
} from "@/app/mcp-token-actions";
import type { Locale } from "@/data/museum";
import type { Dict } from "@/i18n/dict";
import { fieldClass } from "./AuthForms";

type Copy = Dict["compte"];
const btn = "inline-flex min-h-11 items-center justify-center rounded-full bg-navy-900 px-6 font-semibold text-stone-100 hover:bg-navy-700 disabled:opacity-60";
const btnGhost = "inline-flex min-h-11 items-center justify-center rounded-full border border-sand-400 px-5 font-semibold text-charcoal hover:border-navy-900 disabled:opacity-60";
const ERR: Record<Exclude<JetonResult, { ok: true }>["error"], keyof Copy> = {
  auth: "errGeneric",
  reason: "mcpErrReason",
  open: "mcpErrOpen",
  notApproved: "mcpErrNotApproved",
  save: "errGeneric",
};

/** Demande d'un jeton MCP personnel ; remis au titulaire une fois la demande approuvée par un administrateur. */
export function McpAccessPanel({ lang, copy, initial, endpoint }: { lang: Locale; copy: Copy; initial: MesJetonsEtat; endpoint: string }) {
  const [etat, setEtat] = useState(initial);
  const [token, setToken] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const fmt = new Intl.DateTimeFormat(lang === "ar" ? "ar-TN" : "fr-FR", { dateStyle: "medium", timeStyle: "short" });

  const run = (fn: () => Promise<JetonResult>) =>
    start(async () => {
      setError(null);
      const res = await fn();
      if (!res.ok) return setError(copy[ERR[res.error]] as string);
      setEtat(res.etat);
      setToken(res.token ?? null);
      if (res.token === undefined) setReason("");
    });

  function submit(e: FormEvent) {
    e.preventDefault();
    run(() => demanderJetonMcp(reason));
  }

  async function copyText(label: string, text: string) {
    await navigator.clipboard.writeText(text).catch(() => {});
    setCopied(label);
    setTimeout(() => setCopied(null), 1500);
  }

  const canRequest = etat.state === "none" || etat.state === "rejected" || etat.state === "revoked";
  const header = token ? `Authorization: Bearer ${token}` : "";

  return (
    <section id="mcp" className="rounded-lg border border-stone-200 bg-white p-6 sm:p-8" aria-labelledby="mcp-title">
      <h2 id="mcp-title" className="font-display text-2xl font-semibold text-navy-900">
        {copy.mcpTitle}
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-charcoal/80">{copy.mcpLead}</p>

      {etat.state === "rejected" && <p className="mt-4 rounded-md bg-[#fbf1dc] px-4 py-3 text-sm text-[#6b4d12]">{copy.mcpRejected}</p>}
      {etat.state === "revoked" && <p className="mt-4 rounded-md bg-[#fbf1dc] px-4 py-3 text-sm text-[#6b4d12]">{copy.mcpRevoked}</p>}

      {canRequest && (
        <form onSubmit={submit} className="mt-5 space-y-3">
          <label htmlFor="mcp-reason" className="block text-sm font-semibold text-charcoal">
            {copy.mcpReasonLabel}
          </label>
          <textarea
            id="mcp-reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            maxLength={300}
            required
            minLength={5}
            aria-describedby="mcp-reason-hint"
            className={fieldClass}
          />
          <p id="mcp-reason-hint" className="text-xs text-grey-500">
            {copy.mcpReasonHint}
          </p>
          <button type="submit" className={btn} disabled={pending || reason.trim().length < 5}>
            {copy.mcpRequest}
          </button>
        </form>
      )}

      {etat.state === "pending" && (
        <p role="status" className="mt-5 rounded-md bg-[#eef3f8] px-4 py-3 text-sm text-navy-900">
          {copy.mcpPending}
        </p>
      )}

      {etat.state === "approved" && !etat.issued && !token && (
        <div className="mt-5 space-y-3">
          <p role="status" className="rounded-md bg-[#e3efe6] px-4 py-3 text-sm text-[#24492f]">
            {copy.mcpApproved}
          </p>
          <button type="button" className={btn} disabled={pending} onClick={() => run(recupererJetonMcp)}>
            {copy.mcpCollect}
          </button>
        </div>
      )}

      {token && (
        <div className="mt-5 space-y-4">
          <p role="alert" className="rounded-md bg-[#fbf1dc] px-4 py-3 text-sm font-semibold text-[#6b4d12]">
            {copy.mcpTokenOnce}
          </p>
          {[
            ["token", copy.mcpActive, token],
            ["endpoint", copy.mcpEndpoint, endpoint],
            ["header", copy.mcpHeader, header],
          ].map(([key, label, value]) => (
            <div key={key}>
              <p className="text-xs font-semibold text-charcoal/70">{label}</p>
              <div className="mt-1 flex items-start gap-2">
                <code dir="ltr" className="min-w-0 flex-1 rounded-md bg-stone-100 px-3 py-2 font-mono text-xs break-all text-navy-900">
                  {value}
                </code>
                <button type="button" className={btnGhost} onClick={() => copyText(key, value)}>
                  {copied === key ? copy.mcpCopied : copy.mcpCopy}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {etat.state === "approved" && etat.issued && (
        <div className="mt-5 space-y-4">
          {!token && (
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
              <dt className="text-charcoal/70">{copy.mcpActive}</dt>
              <dd dir="ltr" className="font-mono text-navy-900 rtl:text-end">
                {etat.prefix}…
              </dd>
              <dt className="text-charcoal/70">{copy.mcpIssued}</dt>
              <dd>{etat.issuedAt ? fmt.format(new Date(etat.issuedAt)) : "—"}</dd>
              <dt className="text-charcoal/70">{copy.mcpLastUsed}</dt>
              <dd>{etat.lastUsedAt ? fmt.format(new Date(etat.lastUsedAt)) : copy.mcpNeverUsed}</dd>
            </dl>
          )}
          <p className="text-xs text-grey-500">{copy.mcpRegenerateWarn}</p>
          <div className="flex flex-wrap gap-3">
            <button type="button" className={btnGhost} disabled={pending} onClick={() => run(recupererJetonMcp)}>
              {copy.mcpRegenerate}
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => run(revoquerMonJetonMcp)}
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#e2b8b3] px-5 font-semibold text-[#8a2a22] hover:bg-[#fdf6f5] disabled:opacity-60"
            >
              {copy.mcpRevoke}
            </button>
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-4 rounded-md bg-[#f7e3e1] px-4 py-3 text-sm text-[#8a2a22]">
          {error}
        </p>
      )}
    </section>
  );
}
