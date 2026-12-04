"use server";

import { revalidatePath } from "next/cache";
import { addVue, getExhibit, signerLivreOr } from "@/lib/museum";
import { getAdminSupabase, userForAction } from "@/lib/supabase-server";

export async function enregistrerVue(exhibitId: string) {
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
  const ok = await signerLivreOr(pseudo, message, "1.0", { userId: session.user.id, client: getAdminSupabase() });
  if (ok) revalidatePath(`/${lang}/livre-or`);
  return { status: ok ? "ok" : "error" };
}
