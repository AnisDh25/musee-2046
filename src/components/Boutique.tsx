"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { acheterSouvenir, listerAchats, type Achat } from "@/app/boutique-actions";
import { boutiqueItems, boutiqueKinds, type BoutiqueItem, type BoutiqueKind } from "@/data/boutique";
import { imageFor } from "@/data/images";
import type { Locale } from "@/data/museum";
import type { Dict } from "@/i18n/dict";
import {
  EMPTY_ACHATS,
  downloadPostcard,
  getAchatsSnapshot,
  getVisitorId,
  parseAchats,
  saveAchats,
  subscribeAchats,
} from "@/lib/boutique-client";
import {
  emptyMemoryChipProfile,
  getMemoryChipSnapshot,
  parseMemoryChipProfile,
  subscribeMemoryChipProfile,
} from "@/lib/memory-chips";
import { syncProgress, syncPurchases } from "@/lib/account-sync";
import { BadgeArt, CertificateArt, ObjectArt } from "./BoutiqueArt";

type Copy = Dict["boutique"];
const EMPTY_PROFILE = JSON.stringify(emptyMemoryChipProfile());
const fmt = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ""));

/** Solde de jetons : gagnés (profil mémoire) − échangés (achats). */
export function useWallet() {
  const profileSnap = useSyncExternalStore(subscribeMemoryChipProfile, getMemoryChipSnapshot, () => EMPTY_PROFILE);
  const achatsSnap = useSyncExternalStore(subscribeAchats, getAchatsSnapshot, () => EMPTY_ACHATS);
  const profile = parseMemoryChipProfile(profileSnap);
  const achats = parseAchats(achatsSnap);
  const spent = achats.reduce((sum, a) => sum + a.cost, 0);
  return { profile, achats, earned: profile.chips, spent, balance: Math.max(0, profile.chips - spent) };
}

export function BoutiqueBalance({ copy }: { copy: Copy }) {
  const { earned, spent, balance } = useWallet();
  return (
    <div className="mt-10 inline-flex flex-wrap items-end gap-x-8 gap-y-3 rounded-lg border border-white/15 bg-navy-900/60 px-6 py-5 backdrop-blur-sm">
      <div>
        <p className="text-xs tracking-[0.18em] text-stone-200/80 uppercase rtl:tracking-normal">{copy.balance}</p>
        <p className="mt-1 font-mono text-4xl text-brass-500" aria-live="polite">
          {balance} <span className="text-base text-stone-200">{copy.chips}</span>
        </p>
      </div>
      <p className="font-mono text-sm text-stone-200/80">
        {earned} {copy.earned} · {spent} {copy.spent}
      </p>
    </div>
  );
}

function Visual({ item, className = "" }: { item: BoutiqueItem; className?: string }) {
  const photo = item.photo ? imageFor(item.photo) : null;
  if (photo)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={photo} alt="" loading="lazy" className={`h-full w-full object-cover ${className}`} />;
  if (item.kind === "badge")
    return (
      <div className={`grid h-full w-full place-items-center bg-stone-200 ${className}`}>
        <BadgeArt variant={item.art ?? ""} className="h-3/4" />
      </div>
    );
  if (item.kind === "certificat") return <CertificateArt className={`h-full w-full ${className}`} />;
  return <ObjectArt variant={item.art ?? ""} className={`h-full w-full ${className}`} />;
}

const secondary =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-navy-900 px-5 py-2 text-sm font-semibold text-navy-900 hover:bg-navy-900 hover:text-stone-100";

/** Action sur un souvenir déjà obtenu : télécharger, voir le certificat, ou simple mention. */
export function OwnedAction({ item, lang, copy }: { item: BoutiqueItem; lang: Locale; copy: Copy }) {
  const photo = item.photo ? imageFor(item.photo) : null;
  if (item.kind === "carte" && photo)
    return (
      <button
        type="button"
        onClick={() => downloadPostcard(photo, item.legende?.[lang] ?? item.nom[lang], `musee-2046-${item.id}.png`, lang === "ar")}
        className={secondary}
      >
        ↓ {copy.download}
      </button>
    );
  if (item.kind === "fond" && photo)
    return (
      <a href={photo} download={`musee-2046-${item.id}.webp`} className={secondary}>
        ↓ {copy.download}
      </a>
    );
  if (item.kind === "certificat")
    return (
      <Link href={`/${lang}/boutique/certificat`} className={secondary}>
        {copy.view}
      </Link>
    );
  return <span className="inline-flex min-h-11 items-center text-sm font-semibold text-[#2f5a3d]">✓ {copy.owned}</span>;
}

/** Liste des souvenirs obtenus (profil). */
export function OwnedItems({ lang, copy, empty, shopLabel }: { lang: Locale; copy: Copy; empty: string; shopLabel: string }) {
  const { achats } = useWallet();
  const owned = new Set(achats.map((a) => a.itemId));
  const items = boutiqueItems.filter((i) => owned.has(i.id));
  if (!items.length)
    return (
      <p className="rounded-lg border border-dashed border-sand-400 p-6 text-charcoal/75">
        {empty}{" "}
        <Link href={`/${lang}/boutique`} className="font-semibold text-museum-blue underline underline-offset-4">
          {shopLabel}
        </Link>
      </p>
    );
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {items.map((item) => (
        <li key={item.id} className="flex items-center gap-4 rounded-lg border border-stone-200 bg-white p-3">
          <div className="h-16 w-20 shrink-0 overflow-hidden rounded bg-stone-200">
            <Visual item={item} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-display text-lg leading-snug font-semibold text-navy-900">{item.nom[lang]}</p>
            <div className="mt-1">
              <OwnedAction item={item} lang={lang} copy={copy} />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Boutique({ lang, copy }: { lang: Locale; copy: Copy }) {
  const { profile, achats, balance } = useWallet();
  const [filter, setFilter] = useState<"all" | BoutiqueKind>("all");
  const [pending, setPending] = useState<BoutiqueItem | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const owned = new Set(achats.map((a) => a.itemId));

  // Synchronise le carnet avec Supabase (et y envoie les échanges faits hors ligne).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      // Connecté : progression et achats viennent du compte.
      if (await syncProgress()) {
        if (!cancelled) await syncPurchases();
        return;
      }
      const id = getVisitorId();
      const remote = await listerAchats(id);
      if (cancelled || remote.source !== "db") return;
      const local = parseAchats(getAchatsSnapshot());
      const missing = local.filter((a) => !remote.achats.some((r) => r.itemId === a.itemId));
      if (missing.length) {
        const earned = parseMemoryChipProfile(getMemoryChipSnapshot()).chips;
        for (const a of missing) await acheterSouvenir(id, a.itemId, earned);
        const again = await listerAchats(id);
        if (!cancelled && again.source === "db") saveAchats(again.achats);
      } else {
        saveAchats(remote.achats);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  function ask(item: BoutiqueItem) {
    setPending(item);
    setMessage("");
    dialog.current?.showModal();
  }

  async function confirm() {
    const item = pending;
    if (!item || busy) return;
    setBusy(true);
    const nom = item.nom[lang];
    const add = (list: Achat[]) => saveAchats([...list.filter((a) => a.itemId !== item.id), { itemId: item.id, cost: item.cost }]);
    try {
      if (balance < item.cost) {
        setMessage(copy.errInsufficient);
      } else {
        await syncProgress();
        const res = await acheterSouvenir(getVisitorId(), item.id, profile.chips);
        if (res.status === "ok" || res.status === "local") {
          add(parseAchats(getAchatsSnapshot()));
          setMessage(fmt(copy.done, { item: nom }));
        } else if (res.status === "owned") {
          if ((await syncPurchases()) === "local") add(parseAchats(getAchatsSnapshot()));
          setMessage(copy.errOwned);
        } else {
          setMessage(res.status === "insufficient" ? copy.errInsufficient : copy.errGeneric);
        }
      }
    } catch {
      setMessage(copy.errGeneric);
    } finally {
      setBusy(false);
      dialog.current?.close();
      setPending(null);
    }
  }

  const visible = boutiqueItems.filter((i) => filter === "all" || i.kind === filter);
  const ownedItems = boutiqueItems.filter((i) => owned.has(i.id));

  function action(item: BoutiqueItem) {
    if (owned.has(item.id)) return <OwnedAction item={item} lang={lang} copy={copy} />;
    const lacking = item.cost - balance;
    return (
      <button
        type="button"
        onClick={() => ask(item)}
        disabled={lacking > 0}
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-navy-900 px-5 py-2 text-sm font-semibold text-stone-100 hover:bg-navy-700 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-charcoal/60"
      >
        {lacking > 0 ? fmt(copy.missing, { n: lacking }) : `${copy.buy} · ${item.cost} ${copy.chips}`}
      </button>
    );
  }

  return (
    <div className="mx-auto max-w-[90rem] px-4 py-14 sm:px-6 lg:px-10">
      <div className="mb-10 grid gap-4 rounded-lg border border-stone-200 bg-white p-6 md:grid-cols-[auto_1fr] md:items-center md:gap-8">
        <h2 className="font-display text-2xl font-semibold text-navy-900">{copy.earnTitle}</h2>
        <ul className="flex flex-wrap gap-x-8 gap-y-2 text-charcoal">
          <li>
            <Link href={`/${lang}/roue`} className="text-museum-blue underline underline-offset-4 hover:text-navy-900">
              {copy.earnRoue}
            </Link>
          </li>
          <li>
            <Link href={`/${lang}/archives`} className="text-museum-blue underline underline-offset-4 hover:text-navy-900">
              {copy.earnEscape}
            </Link>
          </li>
        </ul>
      </div>

      <p role="status" aria-live="polite" className={message ? "mb-6 rounded-lg bg-navy-900 px-5 py-3 text-stone-100" : "sr-only"}>
        {message}
      </p>

      <div role="group" aria-label={copy.filter} className="mb-8 flex flex-wrap gap-2">
        {(["all", ...boutiqueKinds] as const).map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
            className={`rounded-full border px-4 py-1.5 text-sm transition ${
              filter === f ? "border-navy-900 bg-navy-900 text-stone-100" : "border-sand-400 text-charcoal hover:border-navy-900"
            }`}
          >
            {copy[f]}
            <span className="ms-2 font-mono text-xs opacity-70">
              {f === "all" ? boutiqueItems.length : boutiqueItems.filter((i) => i.kind === f).length}
            </span>
          </button>
        ))}
      </div>

      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {visible.map((item) => (
          <li key={item.id} className="flex flex-col overflow-hidden rounded-lg border border-stone-200 bg-white">
            <div className="relative aspect-[4/3] overflow-hidden bg-stone-200">
              <Visual item={item} />
              {owned.has(item.id) && (
                <span className="absolute end-3 top-3 rounded-full bg-[#2f5a3d] px-3 py-1 text-xs font-semibold text-white">
                  ✓ {copy.owned}
                </span>
              )}
            </div>
            <div className="flex flex-1 flex-col p-5">
              <p className={`text-xs font-semibold tracking-[0.14em] uppercase rtl:tracking-normal ${item.kind === "objet" ? "text-brass-600" : "text-museum-blue"}`}>
                {item.kind === "objet" ? copy.symbolic : copy.digital}
              </p>
              <h3 className="mt-2 font-display text-xl leading-snug font-semibold text-navy-900">{item.nom[lang]}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-charcoal/75">{item.description[lang]}</p>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-sm text-charcoal">
                  {item.cost} {copy.chips}
                </span>
                {action(item)}
              </div>
            </div>
          </li>
        ))}
      </ul>

      <section aria-labelledby="carnet-title" className="mt-20 border-t border-stone-200 pt-12">
        <p className="eyebrow mb-3 text-museum-blue">{copy.eyebrow}</p>
        <h2 id="carnet-title" className="font-display text-3xl font-semibold text-navy-900 sm:text-4xl">
          {copy.carnet}
        </h2>
        {ownedItems.length ? (
          <ul className="mt-8 flex flex-wrap gap-6">
            {ownedItems.map((item) => (
              <li key={item.id} className="w-40 text-center">
                <div className={`mx-auto overflow-hidden bg-stone-200 ${item.kind === "badge" ? "h-28 w-28 rounded-full" : "aspect-[4/3] w-40 rounded-md"}`}>
                  {item.kind === "badge" ? <BadgeArt variant={item.art ?? ""} className="h-full w-full" /> : <Visual item={item} />}
                </div>
                <p className="mt-2 text-sm leading-snug text-charcoal">{item.nom[lang]}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-6 rounded-lg border border-dashed border-sand-400 p-8 text-center text-charcoal/75">{copy.carnetEmpty}</p>
        )}
      </section>

      <p className="mt-12 text-sm text-grey-500">{copy.safety}</p>

      <dialog
        ref={dialog}
        onClose={() => setPending(null)}
        aria-labelledby="boutique-confirm-title"
        className="m-auto w-[min(92vw,30rem)] rounded-lg bg-stone-100 p-0 text-charcoal backdrop:bg-navy-900/70"
      >
        {pending && (
          <div className="p-7">
            <h2 id="boutique-confirm-title" className="font-display text-2xl font-semibold text-navy-900">
              {copy.confirmTitle}
            </h2>
            <p className="mt-4 leading-relaxed">{fmt(copy.confirm, { n: pending.cost, item: pending.nom[lang] })}</p>
            {pending.kind === "objet" && <p className="mt-3 text-sm text-brass-600">{copy.confirmSymbolic}</p>}
            <div className="mt-7 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={() => dialog.current?.close()}
                className="min-h-11 rounded-full border border-sand-400 px-5 font-semibold hover:border-navy-900"
              >
                {copy.cancel}
              </button>
              <button
                type="button"
                onClick={confirm}
                disabled={busy}
                autoFocus
                className="min-h-11 rounded-full bg-navy-900 px-6 font-semibold text-stone-100 hover:bg-navy-700 disabled:opacity-60"
              >
                {copy.confirmYes}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
