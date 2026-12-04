"use client";

// État du compte côté navigateur, partagé par toute la page (une seule souscription Supabase).
// Connecté : la progression est synchronisée à la connexion puis à chaque gain de jeton.
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { syncProgress, syncPurchases } from "./account-sync";
import { setChipAccount, subscribeMemoryChipProfile } from "./memory-chips";
import { getBrowserSupabase } from "./supabase-browser";

export type Account =
  | { status: "loading" }
  | { status: "guest" }
  | { status: "user"; id: string; name: string; avatar: string; admin: boolean };

const LOADING: Account = { status: "loading" };
const GUEST: Account = { status: "guest" };

let state: Account = LOADING;
let started = false;
const listeners = new Set<() => void>();
let unsubscribeChips: (() => void) | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;

function set(next: Account) {
  state = next;
  setChipAccount(next.status === "user");
  listeners.forEach((l) => l());
}

async function load() {
  const db = getBrowserSupabase();
  const { data } = await db.auth.getUser();
  const user = data.user;
  if (!user) {
    unsubscribeChips?.();
    unsubscribeChips = null;
    set(GUEST);
    return;
  }
  const { data: profile } = await db.from("profiles").select("display_name, avatar, role").eq("id", user.id).maybeSingle();
  set({
    status: "user",
    id: user.id,
    name: profile?.display_name ?? user.email?.split("@")[0] ?? "",
    avatar: profile?.avatar ?? "explorateur",
    admin: profile?.role === "admin",
  });
  if (await syncProgress()) void syncPurchases();
  if (!unsubscribeChips)
    unsubscribeChips = subscribeMemoryChipProfile(() => {
      clearTimeout(timer);
      timer = setTimeout(() => void syncProgress(), 1500);
    });
}

function start() {
  if (started) return;
  started = true;
  void load();
  getBrowserSupabase().auth.onAuthStateChange((event) => {
    if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") void load();
  });
}

/** Connexion / déconnexion faites côté serveur (action + redirection sans rechargement) :
 *  on relit la session locale (lecture du cookie, sans appel réseau) et on recharge si l'utilisateur a changé. */
async function refresh() {
  if (!started) return;
  const { data } = await getBrowserSupabase().auth.getSession();
  const id = data.session?.user.id ?? null;
  const current = state.status === "user" ? state.id : state.status === "guest" ? null : undefined;
  if (current !== undefined && id !== current) void load();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  start();
  return () => listeners.delete(listener);
}

export function useAccount(): Account {
  const path = usePathname();
  useEffect(() => {
    void refresh();
  }, [path]);
  return useSyncExternalStore(subscribe, () => state, () => LOADING);
}
