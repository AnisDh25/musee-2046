import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import {
  ExhibitsAdmin,
  GuestbookAdmin,
  McpTokensAdmin,
  UsersAdmin,
  type AdminMcpToken,
  type AdminMessage,
  type AdminUser,
} from "@/components/admin/AdminPanels";
import { boutiqueItem } from "@/data/boutique";
import type { Locale } from "@/data/museum";
import { getDict, isLocale, type Dict } from "@/i18n/dict";
import { getExhibits, getSalles, getTopVues } from "@/lib/museum";
import { COLUMNS as MCP_COLUMNS, type McpTokenRow } from "@/lib/mcp-tokens";
import { cleanProgression, jetonsGagnes } from "@/lib/progression";
import { getAdminSupabase, requireAdmin } from "@/lib/supabase-server";

export async function generateMetadata({ params }: PageProps<"/[lang]/admin">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? { title: getDict(lang).admin.title, robots: { index: false } } : {};
}

const TABS = ["stats", "livre", "comptes", "expositions", "mcp"] as const;
type Tab = (typeof TABS)[number];
type SP = Promise<Record<string, string | string[] | undefined>>;
const daysAgo = (n: number) => new Date(Date.now() - n * 864e5).toISOString();

async function Stats({ lang, c }: { lang: Locale; c: Dict["admin"] }) {
  const db = getAdminSupabase();
  const week = daysAgo(7);
  const [accounts, fresh, achats, visibles, masques, top, exhibits] = await Promise.all([
    db.from("profiles").select("id", { count: "exact", head: true }),
    db.from("profiles").select("id", { count: "exact", head: true }).gte("created_at", week),
    db.from("boutique_achats").select("item_id, cost"),
    db.from("livre_or").select("id", { count: "exact", head: true }).eq("masque", false),
    db.from("livre_or").select("id", { count: "exact", head: true }).eq("masque", true),
    getTopVues(10),
    getExhibits(),
  ]);
  const rows = achats.data ?? [];
  const perItem = new Map<string, number>();
  for (const r of rows) perItem.set(r.item_id as string, (perItem.get(r.item_id as string) ?? 0) + 1);
  const byItem = [...perItem.entries()].sort((a, b) => b[1] - a[1]);
  const spent = rows.reduce((s, r) => s + (r.cost as number), 0);
  const cards: [string, string | number][] = [
    [c.accounts, accounts.count ?? 0],
    [c.newAccounts, fresh.count ?? 0],
    [c.purchases, rows.length],
    [c.chipsSpent, spent],
    [c.messages, `${visibles.count ?? 0} · ${masques.count ?? 0} ${c.hiddenCount}`],
  ];
  const maxViews = Math.max(1, ...top.map((t) => t.total));
  const maxItem = Math.max(1, ...byItem.map(([, n]) => n));
  const title = (id: string) => exhibits.find((e) => e.id === id)?.titre[lang] ?? id;

  const bars = (list: { label: string; value: number; max: number; unit?: string }[]) =>
    list.length ? (
      <ul className="space-y-3">
        {list.map((b) => (
          <li key={b.label}>
            <div className="flex justify-between gap-4 text-sm">
              <span className="truncate">{b.label}</span>
              <span className="shrink-0 font-mono text-charcoal/70">
                {b.value}
                {b.unit ? ` ${b.unit}` : ""}
              </span>
            </div>
            <div className="mt-1 h-2 rounded-full bg-stone-200">
              <div className="h-2 rounded-full bg-brass-500" style={{ width: `${(b.value / b.max) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
    ) : (
      <p className="text-charcoal/70">{c.none}</p>
    );

  return (
    <div className="space-y-8">
      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map(([label, value]) => (
          <div key={label} className="rounded-lg border border-stone-200 bg-white p-5">
            <dt className="text-xs text-charcoal/70">{label}</dt>
            <dd className="mt-2 font-mono text-3xl text-navy-900">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="grid gap-8 lg:grid-cols-2">
        <section className="rounded-lg border border-stone-200 bg-white p-6">
          <h2 className="mb-5 font-display text-xl font-semibold text-navy-900">{c.topViews}</h2>
          {bars(top.map((t) => ({ label: title(t.exhibit_id), value: t.total, max: maxViews, unit: c.views })))}
        </section>
        <section className="rounded-lg border border-stone-200 bg-white p-6">
          <h2 className="mb-5 font-display text-xl font-semibold text-navy-900">{c.byItem}</h2>
          {bars(byItem.map(([id, n]) => ({ label: boutiqueItem(id)?.nom[lang] ?? id, value: n, max: maxItem })))}
        </section>
      </div>
    </div>
  );
}

async function Guestbook({ lang, c }: { lang: Locale; c: Dict["admin"] }) {
  const { data } = await getAdminSupabase()
    .from("livre_or")
    .select("id, pseudo, message, created_at, masque, user_id")
    .order("created_at", { ascending: false })
    .limit(200);
  const messages: AdminMessage[] = (data ?? []).map((m) => ({
    id: m.id as number,
    pseudo: m.pseudo as string,
    message: m.message as string,
    created_at: m.created_at as string,
    masque: Boolean(m.masque),
    compte: Boolean(m.user_id),
  }));
  return <GuestbookAdmin lang={lang} copy={c} messages={messages} />;
}

async function Users({ lang, c, meId }: { lang: Locale; c: Dict["admin"]; meId: string }) {
  const db = getAdminSupabase();
  const [list, profiles, progress, achats] = await Promise.all([
    db.auth.admin.listUsers({ perPage: 200 }),
    db.from("profiles").select("id, display_name, role, created_at"),
    db.from("progress").select("user_id, claimed_ids, claimed_escape_stages, picks"),
    db.from("boutique_achats").select("user_id, cost").not("user_id", "is", null),
  ]);
  const prof = new Map((profiles.data ?? []).map((p) => [p.id as string, p]));
  const prog = new Map((progress.data ?? []).map((p) => [p.user_id as string, p]));
  const users: AdminUser[] = (list.data?.users ?? []).map((u) => {
    const p = prof.get(u.id);
    const g = prog.get(u.id);
    const own = (achats.data ?? []).filter((a) => a.user_id === u.id);
    const earned = g
      ? jetonsGagnes(cleanProgression({ claimedIds: g.claimed_ids, claimedEscapeStages: g.claimed_escape_stages, picks: g.picks }))
      : 0;
    return {
      id: u.id,
      email: u.email ?? "",
      name: (p?.display_name as string) ?? "",
      joined: (p?.created_at as string) ?? u.created_at,
      role: p?.role === "admin" ? "admin" : "visiteur",
      mfa: (u.factors ?? []).some((f) => f.status === "verified"),
      chips: earned - own.reduce((s, a) => s + (a.cost as number), 0),
      items: own.length,
    };
  });
  users.sort((a, b) => b.joined.localeCompare(a.joined));
  return <UsersAdmin lang={lang} copy={c} users={users} meId={meId} />;
}

async function McpTokens({ lang, c }: { lang: Locale; c: Dict["admin"] }) {
  const db = getAdminSupabase();
  const [{ data }, list, profiles] = await Promise.all([
    db.from("mcp_tokens").select(MCP_COLUMNS).order("requested_at", { ascending: false }).limit(300),
    db.auth.admin.listUsers({ perPage: 200 }),
    db.from("profiles").select("id, display_name"),
  ]);
  const emails = new Map((list.data?.users ?? []).map((u) => [u.id, u.email ?? ""]));
  const names = new Map((profiles.data ?? []).map((p) => [p.id as string, p.display_name as string]));
  const tokens: AdminMcpToken[] = ((data ?? []) as McpTokenRow[]).map((t) => ({
    id: t.id,
    name: names.get(t.user_id) ?? "",
    email: emails.get(t.user_id) ?? "",
    reason: t.reason,
    status: t.status,
    prefix: t.token_prefix,
    requested_at: t.requested_at,
    issued_at: t.issued_at,
    last_used_at: t.last_used_at,
  }));
  return <McpTokensAdmin lang={lang} copy={c} tokens={tokens} />;
}

async function Admin({ lang, searchParams }: { lang: Locale; searchParams: SP }) {
  const [session, sp] = await Promise.all([requireAdmin(lang), searchParams]);
  const c = getDict(lang).admin;
  if (session === "forbidden")
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <p className="eyebrow mb-4 text-museum-blue">403</p>
        <h1 className="font-display text-3xl font-semibold text-navy-900">{c.forbidden}</h1>
        <Link href={`/${lang}`} className="mt-8 inline-block font-semibold text-museum-blue underline underline-offset-4">
          ← Musée 2046
        </Link>
      </div>
    );

  const tab: Tab = TABS.includes(sp.onglet as Tab) ? (sp.onglet as Tab) : "stats";
  const labels: Record<Tab, string> = { stats: c.tabStats, livre: c.tabGuestbook, comptes: c.tabUsers, expositions: c.tabExhibits, mcp: c.tabMcp };
  const [exhibits, salles] = tab === "expositions" ? await Promise.all([getExhibits(), getSalles()]) : [[], []];

  return (
    <>
      <section className="dark-zone">
        <div className="mx-auto max-w-[90rem] px-4 pt-14 sm:px-6 lg:px-10">
          <p className="eyebrow mb-3 text-brass-500 rtl:tracking-normal">{c.eyebrow}</p>
          <h1 className="font-display text-4xl font-semibold text-white sm:text-5xl">{c.title}</h1>
          <p className="mt-3 text-stone-200/80">{c.lead}</p>
          <nav aria-label={c.title} className="mt-10 flex gap-1 overflow-x-auto">
            {TABS.map((t) => (
              <Link
                key={t}
                href={`/${lang}/admin?onglet=${t}`}
                aria-current={t === tab ? "page" : undefined}
                className={`rounded-t-md px-5 py-3 text-sm font-semibold whitespace-nowrap ${t === tab ? "bg-stone-100 text-navy-900" : "text-stone-200 hover:text-brass-500"}`}
              >
                {labels[t]}
              </Link>
            ))}
          </nav>
        </div>
      </section>
      <div className="mx-auto max-w-[90rem] px-4 py-10 sm:px-6 lg:px-10">
        {tab === "stats" && <Stats lang={lang} c={c} />}
        {tab === "livre" && <Guestbook lang={lang} c={c} />}
        {tab === "comptes" && <Users lang={lang} c={c} meId={session.user.id} />}
        {tab === "expositions" && <ExhibitsAdmin lang={lang} copy={c} exhibits={exhibits} salles={salles} />}
        {tab === "mcp" && <McpTokens lang={lang} c={c} />}
      </div>
    </>
  );
}

export default async function AdminPage({ params, searchParams }: PageProps<"/[lang]/admin">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <Suspense fallback={<div className="mx-auto h-[60vh] max-w-[90rem] animate-pulse bg-stone-200 motion-reduce:animate-none" />}>
      <Admin lang={lang} searchParams={searchParams} />
    </Suspense>
  );
}
