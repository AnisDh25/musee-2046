"use server";

import { z } from "zod";
import { latestRequest, newToken, toEtat, type MesJetonsEtat } from "@/lib/mcp-tokens";
import { getAdminSupabase, userForAction } from "@/lib/supabase-server";

// Jeton MCP personnel, côté titulaire : demande, récupération (une seule fois par émission) et révocation.

export type { MesJetonsEtat };
export type JetonResult =
  | { ok: true; etat: MesJetonsEtat; token?: string }
  | { ok: false; error: "auth" | "reason" | "open" | "notApproved" | "save" };

export async function lireMonJetonMcp(): Promise<JetonResult> {
  const s = await userForAction();
  if (!s) return { ok: false, error: "auth" };
  return { ok: true, etat: toEtat(await latestRequest(s.user.id)) };
}

const Reason = z.string().trim().min(5).max(300);

export async function demanderJetonMcp(reason: string): Promise<JetonResult> {
  const s = await userForAction();
  if (!s) return { ok: false, error: "auth" };
  const parsed = Reason.safeParse(reason);
  if (!parsed.success) return { ok: false, error: "reason" };
  const current = await latestRequest(s.user.id);
  if (current && (current.status === "pending" || current.status === "approved")) return { ok: false, error: "open" };
  const { error } = await getAdminSupabase().from("mcp_tokens").insert({ user_id: s.user.id, reason: parsed.data });
  if (error) return { ok: false, error: error.code === "23505" ? "open" : "save" };
  return { ok: true, etat: toEtat(await latestRequest(s.user.id)) };
}

/** Émet (ou régénère) le jeton d'une demande approuvée. Le jeton en clair n'est renvoyé qu'ici, une fois. */
export async function recupererJetonMcp(): Promise<JetonResult> {
  const s = await userForAction();
  if (!s) return { ok: false, error: "auth" };
  const current = await latestRequest(s.user.id);
  if (!current || current.status !== "approved") return { ok: false, error: "notApproved" };
  const { token, hash, prefix } = newToken();
  const { error } = await getAdminSupabase()
    .from("mcp_tokens")
    .update({ token_hash: hash, token_prefix: prefix, issued_at: new Date().toISOString(), last_used_at: null })
    .eq("id", current.id)
    .eq("status", "approved");
  if (error) return { ok: false, error: "save" };
  return { ok: true, etat: toEtat(await latestRequest(s.user.id)), token };
}

export async function revoquerMonJetonMcp(): Promise<JetonResult> {
  const s = await userForAction();
  if (!s) return { ok: false, error: "auth" };
  const current = await latestRequest(s.user.id);
  if (current && (current.status === "pending" || current.status === "approved")) {
    const { error } = await getAdminSupabase()
      .from("mcp_tokens")
      .update({ status: "revoked", token_hash: null, decided_at: new Date().toISOString() })
      .eq("id", current.id);
    if (error) return { ok: false, error: "save" };
  }
  return { ok: true, etat: toEtat(await latestRequest(s.user.id)) };
}
