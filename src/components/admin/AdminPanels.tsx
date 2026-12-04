"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition, type FormEvent } from "react";
import {
  approuverJetonMcp,
  changerRole,
  enregistrerExposition,
  masquerMessage,
  refuserJetonMcp,
  reinitialiserMfa,
  revoquerJetonMcp,
  supprimerMessage,
  supprimerUtilisateur,
  type AdminResult,
  type ExhibitInput,
} from "@/app/admin-actions";
import type { Exhibit, Locale, Salle } from "@/data/museum";
import type { Dict } from "@/i18n/dict";
import { fieldClass } from "../auth/AuthForms";

type Copy = Dict["admin"];

const pill = "inline-flex min-h-9 items-center rounded-full border px-3 text-xs font-semibold disabled:opacity-50";
const pillNeutral = `${pill} border-sand-400 text-charcoal hover:border-navy-900`;
const pillDanger = `${pill} border-[#e2b8b3] text-[#8a2a22] hover:bg-[#fdf6f5]`;

function useAdminAction(copy: Copy) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<AdminResult | null>(null);
  const run = (fn: () => Promise<AdminResult>) =>
    start(async () => {
      const res = await fn();
      setMsg(res);
      if (res.ok) router.refresh();
    });
  const notice = msg && (
    <p role={msg.ok ? "status" : "alert"} className={`rounded-md px-4 py-3 text-sm ${msg.ok ? "bg-[#e3efe6] text-[#24492f]" : "bg-[#f7e3e1] text-[#8a2a22]"}`}>
      {copy[msg.message]}
    </p>
  );
  return { pending, run, notice };
}

/** Confirmation via <dialog> natif (pas d'alerte navigateur). */
function useConfirm(copy: Copy) {
  const ref = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<{ text: string; action: () => void } | null>(null);
  const ask = (text: string, action: () => void) => {
    setState({ text, action });
    ref.current?.showModal();
  };
  const dialog = (
    <dialog ref={ref} className="m-auto max-w-sm rounded-lg p-6 shadow-2xl backdrop:bg-navy-900/60" onClose={() => setState(null)}>
      <p className="font-semibold text-navy-900">{state?.text}</p>
      <div className="mt-5 flex justify-end gap-3">
        <button type="button" className={pillNeutral} onClick={() => ref.current?.close()}>
          ✕
        </button>
        <button
          type="button"
          className={pillDanger}
          onClick={() => {
            state?.action();
            ref.current?.close();
          }}
        >
          {copy.confirmYes}
        </button>
      </div>
    </dialog>
  );
  return { ask, dialog };
}

// ——— Livre d'or
export type AdminMessage = { id: number; pseudo: string; message: string; created_at: string; masque: boolean; compte: boolean };

export function GuestbookAdmin({ lang, copy, messages }: { lang: Locale; copy: Copy; messages: AdminMessage[] }) {
  const { pending, run, notice } = useAdminAction(copy);
  const { ask, dialog } = useConfirm(copy);
  const fmt = new Intl.DateTimeFormat(lang === "ar" ? "ar-TN" : "fr-FR", { dateStyle: "medium", timeStyle: "short" });
  if (!messages.length) return <p className="text-charcoal/75">{copy.none}</p>;
  return (
    <div className="space-y-4">
      {notice}
      <ul className="divide-y divide-stone-200 rounded-lg border border-stone-200 bg-white">
        {messages.map((m) => (
          <li key={m.id} className={`flex flex-wrap items-start gap-4 p-4 ${m.masque ? "bg-stone-100" : ""}`}>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-navy-900">
                {m.pseudo}
                {m.compte && <span className="ms-2 text-xs font-normal text-grey-500">●</span>}
              </p>
              <p className={`mt-1 leading-relaxed ${m.masque ? "text-charcoal/50 line-through" : "text-charcoal"}`}>{m.message}</p>
              <p className="mt-1 text-xs text-grey-500">
                {fmt.format(new Date(m.created_at))} · {m.masque ? copy.hidden : copy.visible}
              </p>
            </div>
            <div className="flex gap-2">
              <button type="button" disabled={pending} className={pillNeutral} onClick={() => run(() => masquerMessage(m.id, !m.masque))}>
                {m.masque ? copy.show : copy.hide}
              </button>
              <button type="button" disabled={pending} className={pillDanger} onClick={() => ask(copy.confirmDelete, () => run(() => supprimerMessage(m.id)))}>
                {copy.remove}
              </button>
            </div>
          </li>
        ))}
      </ul>
      {dialog}
    </div>
  );
}

// ——— Utilisateurs
export type AdminUser = {
  id: string;
  email: string;
  name: string;
  joined: string;
  role: "admin" | "visiteur";
  mfa: boolean;
  chips: number;
  items: number;
};

export function UsersAdmin({ lang, copy, users, meId }: { lang: Locale; copy: Copy; users: AdminUser[]; meId: string }) {
  const { pending, run, notice } = useAdminAction(copy);
  const { ask, dialog } = useConfirm(copy);
  const fmt = new Intl.DateTimeFormat(lang === "ar" ? "ar-TN" : "fr-FR", { dateStyle: "medium" });
  return (
    <div className="space-y-4">
      {notice}
      <div className="overflow-x-auto rounded-lg border border-stone-200 bg-white">
        <table className="w-full min-w-[56rem] text-sm">
          <thead className="bg-stone-100 text-start text-xs text-charcoal/70">
            <tr>
              {[copy.email, copy.name, copy.joined, copy.role, copy.mfa, copy.chips, copy.items, copy.actions].map((h) => (
                <th key={h} scope="col" className="px-4 py-3 text-start font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-200">
            {users.map((u) => {
              const me = u.id === meId;
              return (
                <tr key={u.id}>
                  <td className="px-4 py-3" dir="ltr">
                    {u.email}
                  </td>
                  <td className="px-4 py-3">
                    {u.name}
                    {me && <span className="ms-2 text-xs text-grey-500">({copy.you})</span>}
                  </td>
                  <td className="px-4 py-3">{fmt.format(new Date(u.joined))}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded px-2 py-0.5 text-xs font-semibold ${u.role === "admin" ? "bg-navy-900 text-brass-500" : "bg-stone-200"}`}>
                      {u.role === "admin" ? copy.roleAdmin : copy.roleVisitor}
                    </span>
                  </td>
                  <td className="px-4 py-3">{u.mfa ? "✓" : "—"}</td>
                  <td className="px-4 py-3 font-mono">{u.chips}</td>
                  <td className="px-4 py-3 font-mono">{u.items}</td>
                  <td className="px-4 py-3">
                    {!me && (
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={pending}
                          className={pillNeutral}
                          onClick={() => run(() => changerRole(u.id, u.role === "admin" ? "visiteur" : "admin"))}
                        >
                          {u.role === "admin" ? copy.demote : copy.promote}
                        </button>
                        {u.mfa && (
                          <button type="button" disabled={pending} className={pillNeutral} onClick={() => ask(copy.confirmResetMfa, () => run(() => reinitialiserMfa(u.id)))}>
                            {copy.resetMfa}
                          </button>
                        )}
                        <button type="button" disabled={pending} className={pillDanger} onClick={() => ask(copy.confirmDeleteUser, () => run(() => supprimerUtilisateur(u.id)))}>
                          {copy.deleteUser}
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {dialog}
    </div>
  );
}

// ——— Expositions
const TEXT_FIELDS = ["titre", "resume", "histoire", "impact", "inventeurs"] as const;

export function ExhibitsAdmin({ lang, copy, exhibits, salles }: { lang: Locale; copy: Copy; exhibits: Exhibit[]; salles: Salle[] }) {
  const [id, setId] = useState(exhibits[0]?.id ?? "");
  const exhibit = exhibits.find((e) => e.id === id);
  const { pending, run, notice } = useAdminAction(copy);

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!exhibit) return;
    const f = new FormData(e.currentTarget);
    const bi = (k: string) => ({ fr: String(f.get(`${k}.fr`) ?? ""), ar: String(f.get(`${k}.ar`) ?? "") });
    const input: ExhibitInput = {
      id: exhibit.id,
      salle: String(f.get("salle")),
      annee: Number(f.get("annee")),
      type: f.get("type") === "ephemere" ? "ephemere" : "permanente",
      futur: f.get("futur") === "on",
      titre: bi("titre"),
      resume: bi("resume"),
      histoire: bi("histoire"),
      impact: bi("impact"),
      inventeurs: bi("inventeurs"),
    };
    run(() => enregistrerExposition(input));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-4">
        <div className="min-w-72 flex-1">
          <label htmlFor="ex-select" className="text-sm font-semibold text-charcoal">
            {copy.selectExhibit}
          </label>
          <select id="ex-select" value={id} onChange={(e) => setId(e.target.value)} className={fieldClass}>
            {exhibits.map((e) => (
              <option key={e.id} value={e.id}>
                {e.annee} — {e.titre[lang]}
              </option>
            ))}
          </select>
        </div>
        {exhibit && (
          <Link href={`/${lang}/expo/${exhibit.id}`} target="_blank" className="min-h-11 py-3 font-semibold text-museum-blue underline underline-offset-4">
            {copy.viewPage} ↗
          </Link>
        )}
      </div>
      {exhibit && (
        <form key={exhibit.id} onSubmit={submit} className="space-y-6 rounded-lg border border-stone-200 bg-white p-6">
          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label htmlFor="ex-annee" className="text-sm font-semibold">
                {copy.annee}
              </label>
              <input id="ex-annee" name="annee" type="number" min={2006} max={2046} defaultValue={exhibit.annee} required className={fieldClass} />
            </div>
            <div>
              <label htmlFor="ex-salle" className="text-sm font-semibold">
                {copy.salle}
              </label>
              <select id="ex-salle" name="salle" defaultValue={exhibit.salle} className={fieldClass}>
                {salles.map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {s.nom[lang]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ex-type" className="text-sm font-semibold">
                {copy.type}
              </label>
              <select id="ex-type" name="type" defaultValue={exhibit.type} className={fieldClass}>
                <option value="permanente">{copy.permanente}</option>
                <option value="ephemere">{copy.ephemere}</option>
              </select>
            </div>
            <label className="flex items-center gap-2 self-end pb-3 text-sm font-semibold">
              <input type="checkbox" name="futur" defaultChecked={exhibit.futur} className="h-5 w-5 accent-navy-900" />
              {copy.futur}
            </label>
          </div>
          {TEXT_FIELDS.map((k) => {
            const long = k === "histoire" || k === "impact" || k === "resume";
            return (
              <fieldset key={k} className="grid gap-4 border-t border-stone-200 pt-5 lg:grid-cols-2">
                <legend className="mb-2 font-display text-lg font-semibold text-navy-900">{copy[k]}</legend>
                {(["fr", "ar"] as const).map((l) => {
                  const fid = `ex-${k}-${l}`;
                  const props = { id: fid, name: `${k}.${l}`, defaultValue: exhibit[k][l], required: true, dir: l === "ar" ? "rtl" : "ltr", className: fieldClass };
                  return (
                    <div key={l}>
                      <label htmlFor={fid} className="text-xs font-semibold text-charcoal/70">
                        {copy[l]}
                      </label>
                      {long ? <textarea {...props} rows={k === "resume" ? 3 : 6} /> : <input {...props} />}
                    </div>
                  );
                })}
              </fieldset>
            );
          })}
          <div className="space-y-4">
            {notice}
            <button
              type="submit"
              disabled={pending}
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-navy-900 px-6 font-semibold text-stone-100 hover:bg-navy-700 disabled:opacity-60"
            >
              {copy.saveExhibit}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

// ——— Jetons MCP
export type AdminMcpToken = {
  id: number;
  name: string;
  email: string;
  reason: string;
  status: "pending" | "approved" | "rejected" | "revoked";
  prefix: string | null;
  requested_at: string;
  issued_at: string | null;
  last_used_at: string | null;
};

export function McpTokensAdmin({ lang, copy, tokens }: { lang: Locale; copy: Copy; tokens: AdminMcpToken[] }) {
  const { pending, run, notice } = useAdminAction(copy);
  const { ask, dialog } = useConfirm(copy);
  const fmt = new Intl.DateTimeFormat(lang === "ar" ? "ar-TN" : "fr-FR", { dateStyle: "medium", timeStyle: "short" });
  const groups: [string, AdminMcpToken[]][] = [
    [copy.mcpPendingTitle, tokens.filter((t) => t.status === "pending")],
    [copy.mcpActiveTitle, tokens.filter((t) => t.status === "approved")],
    [copy.mcpHistoryTitle, tokens.filter((t) => t.status === "rejected" || t.status === "revoked")],
  ];
  return (
    <div className="space-y-8">
      {notice}
      {groups.map(([title, list]) => (
        <section key={title}>
          <h2 className="mb-3 font-display text-xl font-semibold text-navy-900">
            {title} <span className="font-mono text-base text-charcoal/60">({list.length})</span>
          </h2>
          {list.length ? (
            <ul className="divide-y divide-stone-200 rounded-lg border border-stone-200 bg-white">
              {list.map((t) => (
                <li key={t.id} className="flex flex-wrap items-start gap-4 p-4">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-navy-900">
                      {t.name || "—"}{" "}
                      <span dir="ltr" className="text-sm font-normal text-grey-500">
                        {t.email}
                      </span>
                    </p>
                    <p className="mt-1 leading-relaxed text-charcoal">
                      <span className="text-xs font-semibold text-charcoal/60">{copy.mcpReason} : </span>
                      {t.reason}
                    </p>
                    <p className="mt-1 text-xs text-grey-500">
                      {copy.mcpRequested} {fmt.format(new Date(t.requested_at))} · {copy.mcpStatus[t.status]}
                      {t.status === "approved" && (
                        <>
                          {" · "}
                          {t.issued_at ? (
                            <>
                              {copy.mcpIssued} {fmt.format(new Date(t.issued_at))} (<span dir="ltr" className="font-mono">{t.prefix}…</span>)
                            </>
                          ) : (
                            copy.mcpNotCollected
                          )}
                          {t.last_used_at && ` · ${copy.mcpLastUsed} ${fmt.format(new Date(t.last_used_at))}`}
                        </>
                      )}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {t.status === "pending" && (
                      <>
                        <button type="button" disabled={pending} className={pillNeutral} onClick={() => run(() => approuverJetonMcp(t.id))}>
                          {copy.mcpApprove}
                        </button>
                        <button type="button" disabled={pending} className={pillDanger} onClick={() => run(() => refuserJetonMcp(t.id))}>
                          {copy.mcpReject}
                        </button>
                      </>
                    )}
                    {t.status === "approved" && (
                      <button type="button" disabled={pending} className={pillDanger} onClick={() => ask(copy.mcpRevokeConfirm, () => run(() => revoquerJetonMcp(t.id)))}>
                        {copy.mcpRevoke}
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-charcoal/70">{copy.none}</p>
          )}
        </section>
      ))}
      {dialog}
    </div>
  );
}
