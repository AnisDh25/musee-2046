import "server-only";

import { stages } from "@/data/escape";
import { exhibits } from "@/data/museum";
import { getAdminSupabase } from "./supabase-server";

export type Progression = { claimedIds: string[]; claimedEscapeStages: number[]; picks: number };

const exhibitIds = new Set(exhibits.map((e) => e.id));
const stageIds = new Set(stages.map((s) => s.id));

/** Ne garde que des identifiants réels (expositions, étapes) et sans doublons. */
export const cleanProgression = (p: Partial<Progression> | null | undefined): Progression => ({
  claimedIds: [...new Set((Array.isArray(p?.claimedIds) ? p.claimedIds : []).filter((id) => typeof id === "string" && exhibitIds.has(id)))],
  claimedEscapeStages: [
    ...new Set((Array.isArray(p?.claimedEscapeStages) ? p.claimedEscapeStages : []).filter((id) => Number.isInteger(id) && stageIds.has(id))),
  ],
  picks: Math.max(0, Math.min(10_000, Math.floor(Number(p?.picks) || 0))),
});

/** Jetons gagnés = 1 par souvenir restauré + 1 par étape du Cyber Escape (recalculé côté serveur). */
export const jetonsGagnes = (p: Progression) => p.claimedIds.length + p.claimedEscapeStages.length;

export async function lireProgression(userId: string): Promise<Progression> {
  const { data } = await getAdminSupabase().from("progress").select("*").eq("user_id", userId).maybeSingle();
  return cleanProgression(
    data ? { claimedIds: data.claimed_ids, claimedEscapeStages: data.claimed_escape_stages, picks: data.picks } : null,
  );
}
