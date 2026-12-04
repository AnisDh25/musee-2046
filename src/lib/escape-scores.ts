import "server-only";
import { getSupabase, getSupabaseAdmin } from "./supabase";
import type { Level } from "./escape-server";

// Classement du Cyber Escape Challenge.
// Supabase s'il est configuré (lecture : clé anon ; écriture : clé de service uniquement),
// sinon un classement en mémoire (développement local), comme le livre d'or.

export type ScoreRow = {
  run_id: string;
  pseudo: string;
  level: Level;
  score: number;
  seconds: number;
  hints: number;
  errors: number;
  created_at: string;
};
export type PublicScore = Omit<ScoreRow, "run_id">;

const memScores: ScoreRow[] = [];

const byRank = (a: Pick<ScoreRow, "score" | "seconds" | "created_at">, b: Pick<ScoreRow, "score" | "seconds" | "created_at">) =>
  b.score - a.score || a.seconds - b.seconds || a.created_at.localeCompare(b.created_at);

const strip = ({ run_id: _id, ...rest }: ScoreRow): PublicScore => rest; // eslint-disable-line @typescript-eslint/no-unused-vars

export async function getTopScores(level: Level, limit = 10): Promise<PublicScore[]> {
  const db = getSupabase();
  if (db) {
    const { data } = await db
      .from("escape_scores")
      .select("pseudo, level, score, seconds, hints, errors, created_at")
      .eq("level", level)
      .order("score", { ascending: false })
      .order("seconds", { ascending: true })
      .order("created_at", { ascending: true })
      .limit(limit);
    if (data) return data as PublicScore[];
  }
  return memScores.filter((r) => r.level === level).sort(byRank).slice(0, limit).map(strip);
}

export type AddResult = { ok: true; rank: number } | { ok: false; reason: "duplicate" | "storage" };

/** Enregistre un score (une seule fois par partie) et renvoie son rang dans le niveau. */
export async function addScore(row: Omit<ScoreRow, "created_at">): Promise<AddResult> {
  const created_at = new Date().toISOString();
  const admin = getSupabaseAdmin();
  if (admin) {
    const { error } = await admin.from("escape_scores").insert({ ...row, created_at });
    if (error) return { ok: false, reason: error.code === "23505" ? "duplicate" : "storage" };
    // Rang = nombre de scores strictement meilleurs + 1
    const better = await admin
      .from("escape_scores")
      .select("id", { count: "exact", head: true })
      .eq("level", row.level)
      .or(`score.gt.${row.score},and(score.eq.${row.score},seconds.lt.${row.seconds})`);
    return { ok: true, rank: (better.count ?? 0) + 1 };
  }
  if (getSupabase()) return { ok: false, reason: "storage" }; // base configurée sans clé de service : pas d'écriture publique
  if (memScores.some((r) => r.run_id === row.run_id)) return { ok: false, reason: "duplicate" };
  const full = { ...row, created_at };
  memScores.push(full);
  const rank = memScores.filter((r) => r.level === row.level).sort(byRank).indexOf(full) + 1;
  return { ok: true, rank };
}
