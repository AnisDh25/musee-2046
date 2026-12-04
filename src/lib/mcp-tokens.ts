import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { getAdminSupabase } from "./supabase-server";

// Jetons MCP personnels : « m46_ » + 32 octets aléatoires (base64url).
// Seule l'empreinte SHA-256 est enregistrée ; le jeton en clair n'existe que dans la réponse qui le remet.
export const TOKEN_PREFIX = "m46_";

export type McpTokenStatus = "pending" | "approved" | "rejected" | "revoked";

export type McpTokenRow = {
  id: number;
  user_id: string;
  reason: string;
  status: McpTokenStatus;
  token_prefix: string | null;
  requested_at: string;
  decided_at: string | null;
  issued_at: string | null;
  last_used_at: string | null;
};

export type MesJetonsEtat =
  | { state: "none" }
  | { state: McpTokenStatus; issued: boolean; prefix: string | null; requestedAt: string; issuedAt: string | null; lastUsedAt: string | null };

/** État affiché sur le profil (sans aucune donnée secrète). */
export function toEtat(row: Awaited<ReturnType<typeof latestRequest>>): MesJetonsEtat {
  if (!row) return { state: "none" };
  return {
    state: row.status,
    issued: Boolean(row.issued_at),
    prefix: row.token_prefix,
    requestedAt: row.requested_at,
    issuedAt: row.issued_at,
    lastUsedAt: row.last_used_at,
  };
}

export const COLUMNS = "id, user_id, reason, status, token_prefix, requested_at, decided_at, issued_at, last_used_at";

export const hashToken = (token: string) => createHash("sha256").update(token, "utf8").digest("hex");

export function newToken() {
  const token = TOKEN_PREFIX + randomBytes(32).toString("base64url");
  return { token, hash: hashToken(token), prefix: token.slice(0, TOKEN_PREFIX.length + 6) };
}

/** Dernière demande du compte (la plus récente), ou null. */
export async function latestRequest(userId: string): Promise<McpTokenRow | null> {
  const { data } = await getAdminSupabase()
    .from("mcp_tokens")
    .select(COLUMNS)
    .eq("user_id", userId)
    .order("requested_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return (data as McpTokenRow | null) ?? null;
}

const USE_THROTTLE_MS = 60_000;

/** Vérifie un jeton personnel ; renvoie l'identifiant du titulaire si le jeton est valide et approuvé. */
export async function verifyPersonalToken(token: string): Promise<string | null> {
  if (!token.startsWith(TOKEN_PREFIX) || token.length > 200) return null;
  const db = getAdminSupabase();
  const { data } = await db
    .from("mcp_tokens")
    .select("id, user_id, last_used_at")
    .eq("token_hash", hashToken(token))
    .eq("status", "approved")
    .maybeSingle();
  if (!data) return null;
  const last = data.last_used_at ? Date.parse(data.last_used_at as string) : 0;
  if (Date.now() - last > USE_THROTTLE_MS) {
    await db.from("mcp_tokens").update({ last_used_at: new Date().toISOString() }).eq("id", data.id);
  }
  return data.user_id as string;
}
