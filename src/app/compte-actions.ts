"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { AVATARS } from "@/data/avatars";
import { safePath } from "@/lib/safe-path";
import { getAdminSupabase, getServerSupabase, userForAction } from "@/lib/supabase-server";
import { cleanProgression as clean, jetonsGagnes, lireProgression, type Progression } from "@/lib/progression";

export type FormState = { status: "idle" | "ok" | "error"; message?: string };
type ErrKey = "errCredentials" | "errNotConfirmed" | "errRate" | "errEmailRate" | "errExists" | "errWeak" | "errInvalid" | "errGeneric" | "errCode" | "newPwExpired";
const fail = (message: ErrKey): FormState => ({ status: "error", message });

const lang = (form: FormData) => (form.get("lang") === "ar" ? "ar" : "fr");
/** Chemin de retour interne uniquement (pas de redirection ouverte). */
const safeNext = (form: FormData, fallback: string) => safePath(form.get("suite"), fallback);

async function origin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3046";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

function mapAuthError(e: { code?: string; message?: string; status?: number }): ErrKey {
  const c = e.code ?? "";
  if (c === "invalid_credentials") return "errCredentials";
  if (c === "email_not_confirmed") return "errNotConfirmed";
  // Limite d'envoi d'e-mails du projet (et non une erreur de la personne) : message distinct.
  if (c === "over_email_send_rate_limit") return "errEmailRate";
  if (c === "over_request_rate_limit" || e.status === 429) return "errRate";
  if (c === "user_already_exists" || c === "email_exists") return "errExists";
  if (c === "weak_password") return "errWeak";
  return "errGeneric";
}

const Email = z.string().trim().toLowerCase().email().max(200);
const Password = z.string().min(8).max(200);

export async function seConnecter(_prev: FormState, form: FormData): Promise<FormState> {
  const l = lang(form);
  const parsed = z.object({ email: Email, password: z.string().min(1).max(200) }).safeParse({
    email: form.get("email"),
    password: form.get("password"),
  });
  if (!parsed.success) return fail("errInvalid");
  const db = await getServerSupabase();
  const { error } = await db.auth.signInWithPassword(parsed.data);
  if (error) return fail(mapAuthError(error));
  const next = safeNext(form, `/${l}/profil`);
  const { data } = await db.auth.mfa.getAuthenticatorAssuranceLevel();
  if (data?.nextLevel === "aal2" && data.currentLevel !== "aal2")
    redirect(`/${l}/connexion/verification?suite=${encodeURIComponent(next)}`);
  redirect(next);
}

export async function creerCompte(_prev: FormState, form: FormData): Promise<FormState> {
  const l = lang(form);
  const parsed = z
    .object({ email: Email, password: Password, displayName: z.string().trim().min(1).max(40) })
    .safeParse({ email: form.get("email"), password: form.get("password"), displayName: form.get("displayName") });
  if (!parsed.success) return fail(String(form.get("password") ?? "").length < 8 ? "errWeak" : "errInvalid");
  const next = safeNext(form, `/${l}/profil`);
  const db = await getServerSupabase();
  const { data, error } = await db.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { display_name: parsed.data.displayName },
      emailRedirectTo: `${await origin()}/api/auth/callback?next=${encodeURIComponent(next)}`,
    },
  });
  if (error) return fail(mapAuthError(error));
  // Supabase renvoie un utilisateur sans identité quand l'adresse existe déjà (sans révéler l'existence du compte).
  if (data.user && !data.user.identities?.length) return { status: "ok", message: "signupSent" };
  if (data.session) redirect(next);
  return { status: "ok", message: "signupSent" };
}

export async function motDePasseOublie(_prev: FormState, form: FormData): Promise<FormState> {
  const l = lang(form);
  const email = Email.safeParse(form.get("email"));
  if (!email.success) return fail("errInvalid");
  const db = await getServerSupabase();
  const { error } = await db.auth.resetPasswordForEmail(email.data, {
    redirectTo: `${await origin()}/api/auth/callback?next=/${l}/connexion/nouveau-mot-de-passe`,
  });
  if (error) {
    const key = mapAuthError(error);
    if (key === "errRate" || key === "errEmailRate") return fail(key);
  }
  return { status: "ok", message: "forgotSent" };
}

export async function nouveauMotDePasse(_prev: FormState, form: FormData): Promise<FormState> {
  const l = lang(form);
  const password = Password.safeParse(form.get("password"));
  if (!password.success) return fail("errWeak");
  const db = await getServerSupabase();
  const { data: u } = await db.auth.getUser();
  if (!u.user) return fail("newPwExpired");
  const { error } = await db.auth.updateUser({ password: password.data });
  if (error) return fail(error.code === "insufficient_aal" ? "errCode" : mapAuthError(error));
  redirect(`/${l}/profil?motdepasse=ok`);
}

export async function verifierCode(_prev: FormState, form: FormData): Promise<FormState> {
  const l = lang(form);
  const code = String(form.get("code") ?? "").replace(/\s/g, "");
  if (!/^\d{6}$/.test(code)) return fail("errCode");
  const db = await getServerSupabase();
  const { data: factors } = await db.auth.mfa.listFactors();
  const totp = factors?.totp?.find((f) => f.status === "verified");
  if (!totp) redirect(`/${l}/profil`);
  const { error } = await db.auth.mfa.challengeAndVerify({ factorId: totp.id, code });
  if (error) return fail(mapAuthError(error) === "errRate" ? "errRate" : "errCode");
  redirect(safeNext(form, `/${l}/profil`));
}

export async function seDeconnecter(l: "fr" | "ar") {
  const db = await getServerSupabase();
  await db.auth.signOut();
  redirect(`/${l}`);
}

export async function mettreAJourProfil(_prev: FormState, form: FormData): Promise<FormState> {
  const s = await userForAction();
  if (!s) return fail("errGeneric");
  const parsed = z
    .object({ displayName: z.string().trim().min(1).max(40), avatar: z.enum(AVATARS) })
    .safeParse({ displayName: form.get("displayName"), avatar: form.get("avatar") });
  if (!parsed.success) return fail("errInvalid");
  const { error } = await getAdminSupabase()
    .from("profiles")
    .update({ display_name: parsed.data.displayName, avatar: parsed.data.avatar })
    .eq("id", s.user.id);
  if (error) return fail("errGeneric");
  revalidatePath(`/${lang(form)}/profil`);
  return { status: "ok", message: "saved" };
}

// ——— Progression : fusion navigateur ⇄ compte
/** Fusionne la progression du navigateur avec celle du compte et renvoie le résultat (null si non connecté). */
export async function synchroniserProgression(local: Partial<Progression>): Promise<(Progression & { chips: number }) | null> {
  const s = await userForAction();
  if (!s) return null;
  const remote = await lireProgression(s.user.id);
  const l = clean(local);
  const merged = clean({
    claimedIds: [...remote.claimedIds, ...l.claimedIds],
    claimedEscapeStages: [...remote.claimedEscapeStages, ...l.claimedEscapeStages],
    picks: Math.max(remote.picks, l.picks),
  });
  const changed =
    merged.claimedIds.length !== remote.claimedIds.length ||
    merged.claimedEscapeStages.length !== remote.claimedEscapeStages.length ||
    merged.picks !== remote.picks;
  if (changed) {
    await getAdminSupabase().from("progress").upsert({
      user_id: s.user.id,
      claimed_ids: merged.claimedIds,
      claimed_escape_stages: merged.claimedEscapeStages,
      picks: merged.picks,
      updated_at: new Date().toISOString(),
    });
  }
  return { ...merged, chips: jetonsGagnes(merged) };
}

export async function supprimerMonCompte(_prev: FormState, form: FormData): Promise<FormState> {
  const s = await userForAction();
  if (!s) return fail("errGeneric");
  if (String(form.get("confirm") ?? "").trim().toUpperCase() !== "SUPPRIMER") return fail("errInvalid");
  const db = getAdminSupabase();
  if (s.profile.role === "admin") {
    const { count } = await db.from("profiles").select("id", { count: "exact", head: true }).eq("role", "admin");
    if ((count ?? 0) <= 1) return fail("errGeneric");
  }
  const { error } = await db.auth.admin.deleteUser(s.user.id);
  if (error) return fail("errGeneric");
  const server = await getServerSupabase();
  await server.auth.signOut().catch(() => {});
  redirect(`/${lang(form)}?compte=supprime`);
}
