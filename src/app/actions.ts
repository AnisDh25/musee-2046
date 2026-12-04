"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { addVue, getExhibit, signerLivreOr } from "@/lib/museum";

const ANALYTICS_CONSENT_COOKIE = "musee2046-analytics-consent";
const ANALYTICS_CONSENT_MAX_AGE = 60 * 60 * 24 * 180;

export async function enregistrerChoixAudience(choice: "accepted" | "rejected"): Promise<boolean> {
  if (choice !== "accepted" && choice !== "rejected") return false;

  const cookieStore = await cookies();
  cookieStore.set(ANALYTICS_CONSENT_COOKIE, choice, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: ANALYTICS_CONSENT_MAX_AGE,
  });
  return true;
}

export async function enregistrerVue(exhibitId: string) {
  // The server checks its HttpOnly consent cookie. A client-side flag alone is not enough.
  const cookieStore = await cookies();
  if (cookieStore.get(ANALYTICS_CONSENT_COOKIE)?.value !== "accepted") return;

  if (typeof exhibitId !== "string" || exhibitId.length > 64) return;
  if (!(await getExhibit(exhibitId))) return;
  await addVue(exhibitId);
}

export type LivreState = { status: "idle" | "ok" | "error" | "consent" };

export async function signer(_prev: LivreState, form: FormData): Promise<LivreState> {
  const pseudo = String(form.get("pseudo") ?? "").trim();
  const message = String(form.get("message") ?? "").trim();
  const lang = form.get("lang") === "ar" ? "ar" : "fr";
  const publicationConsent = form.get("publicationConsent") === "on";

  if (!publicationConsent) return { status: "consent" };
  if (!pseudo || pseudo.length > 40 || !message || message.length > 500) return { status: "error" };

  const ok = await signerLivreOr(pseudo, message, "1.1", true);
  if (ok) revalidatePath(`/${lang}/livre-or`);
  return { status: ok ? "ok" : "error" };
}
