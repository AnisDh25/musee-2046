import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { getServerSupabase } from "@/lib/supabase-server";

// Liens envoyés par e-mail (confirmation d'adresse, réinitialisation du mot de passe).
export async function GET(req: NextRequest) {
  const url = req.nextUrl;
  const rawNext = url.searchParams.get("next") ?? "/fr/profil";
  const next = /^\/(fr|ar)(\/[a-z0-9\-/]*)?$/.test(rawNext) ? rawNext : "/fr/profil";
  const lang = next.startsWith("/ar") ? "ar" : "fr";
  const db = await getServerSupabase();

  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;

  const { error } = code
    ? await db.auth.exchangeCodeForSession(code)
    : tokenHash && type
      ? await db.auth.verifyOtp({ token_hash: tokenHash, type })
      : { error: new Error("missing code") };

  const target = new URL(error ? `/${lang}/connexion?lien=expire` : next, url.origin);
  return NextResponse.redirect(target);
}
