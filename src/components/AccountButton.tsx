"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/data/museum";
import type { Dict } from "@/i18n/dict";
import { seDeconnecter } from "@/app/compte-actions";
import { clearLocalAccountData, syncProgress, syncPurchases } from "@/lib/account-sync";
import { subscribeMemoryChipProfile } from "@/lib/memory-chips";
import { getBrowserSupabase } from "@/lib/supabase-browser";
import { BadgeArt } from "./BoutiqueArt";

type Me = { name: string; avatar: string; admin: boolean };

/** Bouton « compte » de l'en-tête : session lue dans le navigateur, les pages restent statiques. */
export function AccountButton({
  lang,
  copy,
  variant = "header",
  onNavigate,
}: {
  lang: Locale;
  copy: Dict["compte"];
  variant?: "header" | "mobile";
  onNavigate?: () => void;
}) {
  const [me, setMe] = useState<Me | null | undefined>(undefined);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const db = getBrowserSupabase();
    let unsubscribeChips: (() => void) | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function load() {
      const { data } = await db.auth.getUser();
      const user = data.user;
      if (!user) {
        setMe(null);
        unsubscribeChips?.();
        unsubscribeChips = null;
        return;
      }
      const { data: profile } = await db.from("profiles").select("display_name, avatar, role").eq("id", user.id).maybeSingle();
      setMe({
        name: profile?.display_name ?? user.email?.split("@")[0] ?? "",
        avatar: profile?.avatar ?? "explorateur",
        admin: profile?.role === "admin",
      });
      // Progression : synchronisée à la connexion, puis à chaque gain de jeton.
      if (await syncProgress()) void syncPurchases();
      if (!unsubscribeChips)
        unsubscribeChips = subscribeMemoryChipProfile(() => {
          clearTimeout(timer);
          timer = setTimeout(() => void syncProgress(), 1500);
        });
    }

    void load();
    const { data: sub } = db.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") void load();
    });
    return () => {
      sub.subscription.unsubscribe();
      unsubscribeChips?.();
      clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  async function logout() {
    clearLocalAccountData();
    await getBrowserSupabase().auth.signOut();
    await seDeconnecter(lang);
  }

  if (me === undefined) return <span className={variant === "header" ? "h-9 w-9" : "hidden"} aria-hidden="true" />;

  if (variant === "mobile") {
    const cls = "block py-3 text-xl text-stone-100 hover:text-brass-500";
    return me ? (
      <div className="mt-6 border-t border-white/10 pt-6">
        <Link href={`/${lang}/profil`} onClick={onNavigate} className={cls}>
          {copy.profile}
        </Link>
        {me.admin && (
          <Link href={`/${lang}/admin`} onClick={onNavigate} className={cls}>
            {copy.admin}
          </Link>
        )}
        <button type="button" onClick={logout} className={`${cls} w-full text-start`}>
          {copy.logout}
        </button>
      </div>
    ) : (
      <div className="mt-6 border-t border-white/10 pt-6">
        <Link href={`/${lang}/connexion`} onClick={onNavigate} className={cls}>
          {copy.login}
        </Link>
      </div>
    );
  }

  if (!me)
    return (
      <Link
        href={`/${lang}/connexion`}
        className="hidden rounded-full border border-white/25 px-4 py-1.5 text-sm text-stone-100 hover:border-brass-500 hover:text-brass-500 sm:inline-flex"
      >
        {copy.login}
      </Link>
    );

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${copy.account} — ${me.name}`}
        onClick={() => setOpen((v) => !v)}
        className="grid h-9 w-9 place-items-center rounded-full ring-1 ring-white/25 hover:ring-brass-500"
      >
        <BadgeArt variant={me.avatar} className="h-9 w-9" />
      </button>
      {open && (
        <div role="menu" className="absolute end-0 top-12 z-50 w-56 overflow-hidden rounded-lg border border-stone-200 bg-stone-100 text-charcoal shadow-xl">
          <p className="truncate border-b border-stone-200 px-4 py-3 text-sm font-semibold text-navy-900">{me.name}</p>
          <Link role="menuitem" href={`/${lang}/profil`} onClick={() => setOpen(false)} className="block px-4 py-2.5 text-sm hover:bg-stone-200">
            {copy.profile}
          </Link>
          {me.admin && (
            <Link role="menuitem" href={`/${lang}/admin`} onClick={() => setOpen(false)} className="block px-4 py-2.5 text-sm hover:bg-stone-200">
              {copy.admin}
            </Link>
          )}
          <button role="menuitem" type="button" onClick={logout} className="block w-full border-t border-stone-200 px-4 py-2.5 text-start text-sm hover:bg-stone-200">
            {copy.logout}
          </button>
        </div>
      )}
    </div>
  );
}
