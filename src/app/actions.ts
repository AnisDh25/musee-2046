"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { addVue, getExhibit, signerLivreOr } from "@/lib/museum";
import { getAdminSupabase, userForAction } from "@/lib/supabase-server";
import { randomUUID } from "node:crypto";
import { PRIVACY_POLICY_VERSION } from "@/lib/legal-config";

const ANALYTICS_CONSENT_COOKIE = "musee2046-analytics-consent";
const ANALYTICS_CONSENT_MAX_AGE = 60 * 60 * 24 * 180;
const CONSENT_VERSION = PRIVACY_POLICY_VERSION;

export async function enregistrerChoixAudience(choice: "accepted" | "rejected"): Promise<boolean> {
  if (choice !== "accepted" && choice !== "rejected") return false;

  const consentId = randomUUID();
  const databaseConfigured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);

  // An acceptance is effective only after its server-side proof is persisted.
  if (choice === "accepted" && (!databaseConfigured || !process.env.SUPABASE_SERVICE_ROLE_KEY)) return false;
  if (databaseConfigured && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    try {
      const { error } = await getAdminSupabase().from("analytics_consent_logs").insert({
        id: consentId,
        choice,
        policy_version: PRIVACY_POLICY_VERSION,
        recorded_at: new Date().toISOString(),
      });
      if (error && choice === "accepted") return false;
    } catch {
      if (choice === "accepted") return false;
    }
  }

  const cookieStore = await cookies();
  cookieStore.set(ANALYTICS_CONSENT_COOKIE, [choice, CONSENT_VERSION, consentId, Date.now()].join("|"), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: ANALYTICS_CONSENT_MAX_AGE,
  });
  return true;
}

export async function enregistrerVue(exhibitId: string) {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return;

  const cookieStore = await cookies();
  const consent = cookieStore.get(ANALYTICS_CONSENT_COOKIE)?.value ?? "";
  const [choice, version, consentId, timestamp] = consent.split("|");
  if (choice !== "accepted" || version !== CONSENT_VERSION || !consentId || !/^\d+$/.test(timestamp ?? "")) return;

  const consentAt = Number(timestamp);
  if (
    !Number.isFinite(consentAt) ||
    consentAt > Date.now() ||
    Date.now() - consentAt > ANALYTICS_CONSENT_MAX_AGE * 1000
  ) return;

  // A client-side flag or cookie alone is insufficient: confirm the server-side proof.
  try {
    const { data: proof, error: proofError } = await getAdminSupabase()
      .from("analytics_consent_logs")
      .select("id")
      .eq("id", consentId)
      .eq("choice", "accepted")
      .eq("policy_version", PRIVACY_POLICY_VERSION)
      .maybeSingle();
    if (proofError || !proof) return;
  } catch {
    return;
  }

  if (typeof exhibitId !== "string" || exhibitId.length > 64) return;
  if (!(await getExhibit(exhibitId))) return;
  await addVue(exhibitId);
}

export type LivreState = { status: "idle" | "ok" | "error" | "consent" | "auth" };

export async function signer(_prev: LivreState, form: FormData): Promise<LivreState> {
  const pseudo = String(form.get("pseudo") ?? "").trim();
  const message = String(form.get("message") ?? "").trim();
  const lang = form.get("lang") === "ar" ? "ar" : "fr";
  const publicationConsent = form.get("publicationConsent") === "on";

  if (!publicationConsent) return { status: "consent" };
  if (!pseudo || pseudo.length > 40 || !message || message.length > 500) return { status: "error" };
  // Signer le livre d'or exige un compte.
  const session = await userForAction();
  if (!session) return { status: "auth" };
  const ok = await signerLivreOr(pseudo, message, PRIVACY_POLICY_VERSION, { userId: session.user.id, client: getAdminSupabase() });
  if (ok) revalidatePath(`/${lang}/livre-or`);
  return { status: ok ? "ok" : "error" };
}
