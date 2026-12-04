"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { adminForAction, getAdminSupabase } from "@/lib/supabase-server";

export type AdminResult = { ok: boolean; message: "done" | "errAuth" | "errSave" | "errSelf" | "errLastAdmin" };
const done: AdminResult = { ok: true, message: "done" };
const err = (message: AdminResult["message"]): AdminResult => ({ ok: false, message });
const UUID = z.string().uuid();

function revalidateLivre() {
  for (const l of ["fr", "ar"]) revalidatePath(`/${l}/livre-or`);
}

// ——— Livre d'or
export async function masquerMessage(id: number, masque: boolean): Promise<AdminResult> {
  if (!(await adminForAction())) return err("errAuth");
  if (!Number.isInteger(id)) return err("errSave");
  const { error } = await getAdminSupabase().from("livre_or").update({ masque: Boolean(masque) }).eq("id", id);
  if (error) return err("errSave");
  revalidateLivre();
  return done;
}

export async function supprimerMessage(id: number): Promise<AdminResult> {
  if (!(await adminForAction())) return err("errAuth");
  if (!Number.isInteger(id)) return err("errSave");
  const { error } = await getAdminSupabase().from("livre_or").delete().eq("id", id);
  if (error) return err("errSave");
  revalidateLivre();
  return done;
}

// ——— Utilisateurs
async function adminCount() {
  const { count } = await getAdminSupabase().from("profiles").select("id", { count: "exact", head: true }).eq("role", "admin");
  return count ?? 0;
}

export async function changerRole(userId: string, role: "admin" | "visiteur"): Promise<AdminResult> {
  const me = await adminForAction();
  if (!me) return err("errAuth");
  if (!UUID.safeParse(userId).success || (role !== "admin" && role !== "visiteur")) return err("errSave");
  if (userId === me.user.id) return err("errSelf");
  if (role === "visiteur" && (await adminCount()) <= 1) return err("errLastAdmin");
  const { error } = await getAdminSupabase().from("profiles").update({ role }).eq("id", userId);
  return error ? err("errSave") : done;
}

export async function supprimerUtilisateur(userId: string): Promise<AdminResult> {
  const me = await adminForAction();
  if (!me) return err("errAuth");
  if (!UUID.safeParse(userId).success) return err("errSave");
  if (userId === me.user.id) return err("errSelf");
  const db = getAdminSupabase();
  const { data: target } = await db.from("profiles").select("role").eq("id", userId).maybeSingle();
  if (target?.role === "admin" && (await adminCount()) <= 1) return err("errLastAdmin");
  const { error } = await db.auth.admin.deleteUser(userId);
  if (error) return err("errSave");
  revalidateLivre();
  return done;
}

/** Retire tous les facteurs MFA d'un compte (personne ayant perdu son téléphone). */
export async function reinitialiserMfa(userId: string): Promise<AdminResult> {
  const me = await adminForAction();
  if (!me) return err("errAuth");
  if (!UUID.safeParse(userId).success) return err("errSave");
  if (userId === me.user.id) return err("errSelf");
  const db = getAdminSupabase();
  const { data, error } = await db.auth.admin.mfa.listFactors({ userId });
  if (error) return err("errSave");
  for (const f of data?.factors ?? []) {
    const res = await db.auth.admin.mfa.deleteFactor({ userId, id: f.id });
    if (res.error) return err("errSave");
  }
  return done;
}

// ——— Expositions
const Text = (max: number) => z.string().trim().min(1).max(max);
const Bilingual = (max: number) => z.object({ fr: Text(max), ar: Text(max) });

const ExhibitInput = z.object({
  id: z.string().regex(/^[a-z0-9-]{1,64}$/),
  salle: z.string().regex(/^[a-z0-9-]{1,40}$/),
  annee: z.coerce.number().int().min(2006).max(2046),
  type: z.enum(["permanente", "ephemere"]),
  futur: z.boolean(),
  titre: Bilingual(160),
  resume: Bilingual(600),
  histoire: Bilingual(4000),
  impact: Bilingual(4000),
  inventeurs: Bilingual(300),
});
export type ExhibitInput = z.infer<typeof ExhibitInput>;

export async function enregistrerExposition(input: ExhibitInput): Promise<AdminResult> {
  if (!(await adminForAction())) return err("errAuth");
  const parsed = ExhibitInput.safeParse(input);
  if (!parsed.success) return err("errSave");
  const { id, ...fields } = parsed.data;
  const db = getAdminSupabase();
  const { data: salle } = await db.from("salles").select("slug").eq("slug", fields.salle).maybeSingle();
  if (!salle) return err("errSave");
  const { error } = await db.from("exhibits").update(fields).eq("id", id);
  if (error) return err("errSave");
  // Les pages publiques lisent les contenus via un cache étiqueté « museum ».
  updateTag("museum");
  return done;
}

// ——— Jetons MCP personnels
async function deciderJeton(id: number, from: string[], patch: Record<string, unknown>): Promise<AdminResult> {
  const me = await adminForAction();
  if (!me) return err("errAuth");
  if (!Number.isInteger(id)) return err("errSave");
  const { data, error } = await getAdminSupabase()
    .from("mcp_tokens")
    .update({ ...patch, decided_at: new Date().toISOString(), decided_by: me.user.id })
    .eq("id", id)
    .in("status", from)
    .select("id");
  return error || !data?.length ? err("errSave") : done;
}

export async function approuverJetonMcp(id: number) {
  return deciderJeton(id, ["pending"], { status: "approved" });
}

export async function refuserJetonMcp(id: number) {
  return deciderJeton(id, ["pending"], { status: "rejected" });
}

/** Révoque : le jeton cesse de fonctionner immédiatement (son empreinte est effacée). */
export async function revoquerJetonMcp(id: number) {
  return deciderJeton(id, ["pending", "approved"], { status: "revoked", token_hash: null });
}
