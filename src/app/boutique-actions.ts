"use server";

import { boutiqueItem } from "@/data/boutique";
import { stages } from "@/data/escape";
import { exhibits } from "@/data/museum";
import { jetonsGagnes, lireProgression } from "@/lib/progression";
import { getSupabase } from "@/lib/supabase";
import { getAdminSupabase, userForAction } from "@/lib/supabase-server";

export type Achat = { itemId: string; cost: number };
export type ListeAchats = { source: "db" | "local" | "compte"; achats: Achat[] };
export type AchatResult = { status: "ok" | "owned" | "insufficient" | "local" | "error" };

// Jetons gagnables au maximum : 1 par étape du Cyber Escape + 1 par souvenir restauré.
const MAX_EARNABLE = stages.length + exhibits.length;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

// Table ou fonction absente (migration pas encore appliquée).
const MISSING = new Set(["42P01", "42883", "PGRST202", "PGRST205"]);

async function lire(visitorId: string): Promise<Achat[] | "local"> {
  const db = getSupabase();
  if (!db) return "local";
  const { data, error } = await db.rpc("boutique_achats_de", { v: visitorId });
  if (error) return MISSING.has(error.code) ? "local" : [];
  return (data as { item_id: string; cost: number }[]).map((r) => ({ itemId: r.item_id, cost: r.cost }));
}

async function lireCompte(userId: string): Promise<Achat[]> {
  const { data } = await getAdminSupabase().from("boutique_achats").select("item_id, cost").eq("user_id", userId).order("created_at");
  return (data ?? []).map((r) => ({ itemId: r.item_id as string, cost: r.cost as number }));
}

/** Rattache au compte les achats anonymes faits sur cet appareil (une seule fois par souvenir). */
async function rattacher(userId: string, visitorId: string) {
  if (!UUID.test(visitorId)) return;
  const db = getAdminSupabase();
  const owned = new Set((await lireCompte(userId)).map((a) => a.itemId));
  const { data } = await db.from("boutique_achats").select("id, item_id").eq("visitor_id", visitorId).is("user_id", null);
  const ids = (data ?? []).filter((r) => !owned.has(r.item_id as string)).map((r) => r.id as number);
  if (ids.length) await db.from("boutique_achats").update({ user_id: userId }).in("id", ids);
}

export async function listerAchats(visitorId: string): Promise<ListeAchats> {
  const session = await userForAction();
  if (session) {
    await rattacher(session.user.id, visitorId);
    return { source: "compte", achats: await lireCompte(session.user.id) };
  }
  if (!UUID.test(visitorId)) return { source: "local", achats: [] };
  const achats = await lire(visitorId);
  return achats === "local" ? { source: "local", achats: [] } : { source: "db", achats };
}

export async function acheterSouvenir(visitorId: string, itemId: string, earnedChips: number): Promise<AchatResult> {
  const item = boutiqueItem(itemId);
  if (!UUID.test(visitorId) || !item || !Number.isFinite(earnedChips)) return { status: "error" };

  // Connecté : solde calculé uniquement à partir de la progression enregistrée sur le compte.
  const session = await userForAction();
  if (session) {
    const [progress, existing] = await Promise.all([lireProgression(session.user.id), lireCompte(session.user.id)]);
    if (existing.some((a) => a.itemId === item.id)) return { status: "owned" };
    const spent = existing.reduce((sum, a) => sum + a.cost, 0);
    if (spent + item.cost > jetonsGagnes(progress)) return { status: "insufficient" };
    const { error } = await getAdminSupabase()
      .from("boutique_achats")
      // visitor_id aléatoire : deux comptes utilisés sur le même appareil ne se bloquent pas mutuellement.
      .insert({ visitor_id: crypto.randomUUID(), user_id: session.user.id, item_id: item.id, cost: item.cost });
    if (!error) return { status: "ok" };
    return { status: error.code === "23505" ? "owned" : "error" };
  }

  const earned = Math.min(Math.max(0, Math.floor(earnedChips)), MAX_EARNABLE);
  const existing = await lire(visitorId);
  if (existing === "local") return { status: "local" };
  if (existing.some((a) => a.itemId === item.id)) return { status: "owned" };
  const spent = existing.reduce((sum, a) => sum + a.cost, 0);
  if (spent + item.cost > earned) return { status: "insufficient" };

  const { error } = await getSupabase()!
    .from("boutique_achats")
    .insert({ visitor_id: visitorId, item_id: item.id, cost: item.cost });
  if (!error) return { status: "ok" };
  if (error.code === "23505") return { status: "owned" };
  if (MISSING.has(error.code)) return { status: "local" };
  return { status: "error" };
}
