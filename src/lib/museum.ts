import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { getSupabase, getSupabaseAdmin } from "./supabase";
import {
  salles as localSalles,
  exhibits as localExhibits,
  visites as localVisites,
  type Exhibit,
  type Salle,
  type Visite,
} from "@/data/museum";

// Point d'entrée unique pour lire les contenus du musée.
// Lit Supabase si configuré, sinon les données locales (src/data/museum.ts).

async function fromDb<R>(table: string, order: string, fallback: R[]): Promise<R[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("museum");
  const db = getSupabase();
  if (!db) return fallback;
  const { data, error } = await db.from(table).select("*").order(order);
  if (error || !data?.length) return fallback;
  return data as R[];
}

export async function getSalles(): Promise<Salle[]> {
  return fromDb<Salle>("salles", "ordre", localSalles);
}

export async function getSalle(slug: string): Promise<Salle | undefined> {
  return (await getSalles()).find((s) => s.slug === slug);
}

export async function getExhibits(): Promise<Exhibit[]> {
  const list = await fromDb<Exhibit>("exhibits", "annee", localExhibits);
  return [...list].sort((a, b) => a.annee - b.annee);
}

export async function getExhibitsBySalle(slug: string): Promise<Exhibit[]> {
  return (await getExhibits()).filter((e) => e.salle === slug);
}

export async function getExhibit(id: string): Promise<Exhibit | undefined> {
  return (await getExhibits()).find((e) => e.id === id);
}

export async function searchExhibits(query: string): Promise<Exhibit[]> {
  const q = query.trim().toLowerCase();
  if (!q) return getExhibits();
  return (await getExhibits()).filter((e) =>
    [e.titre.fr, e.titre.ar, e.resume.fr, e.resume.ar, e.inventeurs.fr, ...e.tags, String(e.annee)]
      .join(" ")
      .toLowerCase()
      .includes(q),
  );
}

export async function getVisites(): Promise<Visite[]> {
  return fromDb<Visite>("visites", "slug", localVisites);
}

export async function getVisite(slug: string): Promise<Visite | undefined> {
  return (await getVisites()).find((v) => v.slug === slug);
}

// ——— Vues & livre d'or

const memVues = new Map<string, number>();
const memLivre: { id: number; pseudo: string; message: string; created_at: string }[] = [];

export async function addVue(exhibitId: string) {
  // Only aggregate totals are stored. No raw visit event or timestamp is retained.
  // This server-only call runs after the HttpOnly consent check in the server action.
  const db = getSupabaseAdmin();
  if (db) {
    const { error } = await db.rpc("increment_vue", { p_exhibit_id: exhibitId });
    if (error) throw error;
    return;
  }

  // No persistent analytics fallback is used in production without the service key.
  if (process.env.NODE_ENV === "production" || getSupabase()) return;
  memVues.set(exhibitId, (memVues.get(exhibitId) ?? 0) + 1);
}

export async function getTopVues(limit = 4): Promise<{ exhibit_id: string; total: number }[]> {
  const db = getSupabase();
  if (db) {
    const { data } = await db.from("top_vues").select("*").limit(limit);
    if (data) return data as { exhibit_id: string; total: number }[];
  }
  return [...memVues.entries()]
    .map(([exhibit_id, total]) => ({ exhibit_id, total }))
    .sort((a, b) => b.total - a.total)
    .slice(0, limit);
}

export type Signature = { id: number; pseudo: string; message: string; created_at: string };

export async function getLivreOr(limit = 50): Promise<Signature[]> {
  const db = getSupabase();
  if (db) {
    const { data } = await db
      .from("livre_or_public")
      .select("id,pseudo,message,created_at")
      .order("created_at", { ascending: false })
      .limit(limit);
    if (data) return data as Signature[];
  }
  return memLivre.slice(0, limit);
}

export async function signerLivreOr(
  pseudo: string,
  message: string,
  privacyPolicyVersion = "1.2",
  publicationConsent = false,
): Promise<boolean> {
  // Le contrôle est répété ici : aucune écriture sans accord explicite de publication.
  if (publicationConsent !== true) return false;

  const db = getSupabaseAdmin();
  if (db) {
    const { error } = await db.from("livre_or").insert({
      pseudo,
      message,
      publication_consent: true,
      publication_consent_at: new Date().toISOString(),
      privacy_policy_version: privacyPolicyVersion,
    });
    return !error;
  }

  // Le stockage mémoire est réservé au développement sans Supabase.
  // En production, une clé service_role manquante entraîne un échec fermé.
  if (process.env.NODE_ENV === "production" || getSupabase()) return false;

  memLivre.unshift({ id: Date.now(), pseudo, message, created_at: new Date().toISOString() });
  return true;
}
