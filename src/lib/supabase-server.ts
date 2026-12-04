import "server-only";

import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Locale } from "@/data/museum";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** Client Supabase de l'utilisateur courant (session lue dans les cookies). */
export async function getServerSupabase() {
  const store = await cookies();
  return createServerClient(URL, ANON, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          for (const { name, value, options } of list) store.set(name, value, options);
        } catch {
          // Appelé depuis un Server Component : le proxy rafraîchit la session.
        }
      },
    },
  });
}

let admin: SupabaseClient | null = null;
/** Client « service role » : contourne la RLS. À n'utiliser qu'après requireAdmin() ou pour l'utilisateur lui-même. */
export function getAdminSupabase() {
  if (!admin) {
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!URL || !key) throw new Error("SUPABASE_SERVICE_ROLE_KEY manquant");
    admin = createClient(URL, key, { auth: { persistSession: false, autoRefreshToken: false } });
  }
  return admin;
}

export type Profile = { id: string; display_name: string; avatar: string | null; role: "visiteur" | "admin"; created_at: string };

export type Session = {
  user: User;
  profile: Profile;
  /** Niveau d'assurance : aal2 = double authentification validée. */
  aal: "aal1" | "aal2";
  /** Un facteur TOTP vérifié existe (la double authentification est active). */
  mfaEnabled: boolean;
};

/** Session courante, ou null. Ne redirige pas. */
export async function getSession(): Promise<Session | null> {
  if (!URL || !ANON) return null;
  const db = await getServerSupabase();
  const { data: userData } = await db.auth.getUser();
  const user = userData.user;
  if (!user) return null;
  const [{ data: aalData }, { data: profile }] = await Promise.all([
    db.auth.mfa.getAuthenticatorAssuranceLevel(),
    getAdminSupabase().from("profiles").select("*").eq("id", user.id).maybeSingle(),
  ]);
  return {
    user,
    profile: (profile as Profile | null) ?? {
      id: user.id,
      display_name: String(user.user_metadata?.display_name ?? user.email?.split("@")[0] ?? "Visiteur"),
      avatar: null,
      role: "visiteur",
      created_at: user.created_at,
    },
    aal: aalData?.currentLevel === "aal2" ? "aal2" : "aal1",
    mfaEnabled: aalData?.nextLevel === "aal2",
  };
}

/** Pages réservées : redirige vers la connexion, ou vers la vérification du code si la double authentification est en attente. */
export async function requireUser(lang: Locale, next: string): Promise<Session> {
  const s = await getSession();
  if (!s) redirect(`/${lang}/connexion?suite=${encodeURIComponent(next)}`);
  if (s.mfaEnabled && s.aal !== "aal2") redirect(`/${lang}/connexion/verification?suite=${encodeURIComponent(next)}`);
  return s;
}

/** Administration : rôle admin + double authentification obligatoire et validée. */
export async function requireAdmin(lang: Locale): Promise<Session | "forbidden"> {
  const s = await requireUser(lang, `/${lang}/admin`);
  if (s.profile.role !== "admin") return "forbidden";
  if (!s.mfaEnabled) redirect(`/${lang}/profil?mfa=requis#securite`);
  return s;
}

/** Variante pour les actions serveur : ne redirige pas, renvoie null si l'accès est refusé. */
export async function adminForAction(): Promise<Session | null> {
  const s = await getSession();
  if (!s || s.profile.role !== "admin" || !s.mfaEnabled || s.aal !== "aal2") return null;
  return s;
}

/** Utilisateur pour une action serveur : connecté et, si la double authentification est active, validée. */
export async function userForAction(): Promise<Session | null> {
  const s = await getSession();
  if (!s || (s.mfaEnabled && s.aal !== "aal2")) return null;
  return s;
}
