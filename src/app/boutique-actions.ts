"use server";

import { boutiqueItem } from "@/data/boutique";
import { jetonsGagnes, lireProgression } from "@/lib/progression";
import { getAdminSupabase, userForAction } from "@/lib/supabase-server";

// La boutique exige un compte : solde et achats sont calculés côté serveur à partir du compte.
export type Achat = { itemId: string; cost: number };
export type ListeAchats = { source: "compte" | "invite"; achats: Achat[] };
export type AchatResult = { status: "ok" | "owned" | "insufficient" | "auth" | "error" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function lireCompte(userId: string): Promise<Achat[]> {
  const { data } = await getAdminSupabase().from("boutique_achats").select("item_id, cost").eq("user_id", userId).order("created_at");
  return (data ?? []).map((r) => ({ itemId: r.item_id as string, cost: r.cost as number }));
}

/** Rattache au compte les achats faits anonymement sur cet appareil avant l'obligation de compte. */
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
  if (!session) return { source: "invite", achats: [] };
  await rattacher(session.user.id, visitorId);
  return { source: "compte", achats: await lireCompte(session.user.id) };
}

export async function acheterSouvenir(itemId: string): Promise<AchatResult> {
  const item = boutiqueItem(itemId);
  if (!item) return { status: "error" };
  const session = await userForAction();
  if (!session) return { status: "auth" };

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
