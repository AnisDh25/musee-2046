"use server";

import { revalidatePath } from "next/cache";
import { addVue, getExhibit, signerLivreOr } from "@/lib/museum";

export async function enregistrerVue(exhibitId: string) {
  if (typeof exhibitId !== "string" || exhibitId.length > 64) return;
  if (!(await getExhibit(exhibitId))) return;
  await addVue(exhibitId);
}

export type LivreState = { status: "idle" | "ok" | "error" };

export async function signer(_prev: LivreState, form: FormData): Promise<LivreState> {
  const pseudo = String(form.get("pseudo") ?? "").trim();
  const message = String(form.get("message") ?? "").trim();
  const lang = form.get("lang") === "ar" ? "ar" : "fr";
  if (!pseudo || pseudo.length > 40 || !message || message.length > 500) return { status: "error" };
  const ok = await signerLivreOr(pseudo, message);
  if (ok) revalidatePath(`/${lang}/livre-or`);
  return { status: ok ? "ok" : "error" };
}
