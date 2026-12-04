import { exhibits, salles, visites, type Exhibit, type Visite } from "../data/museum";
import { getSupabase } from "../lib/supabase";

/** Ce que le moteur lit du musée. Injecté : le moteur ne dépend d'aucun module serveur du site. */
export type Base = { exhibits: Exhibit[]; rooms: string[]; visites: Visite[]; views?: Record<string, number> };

export const staticBase = async (): Promise<Base> => ({
  exhibits,
  rooms: salles.map((s) => s.slug),
  visites,
});

/**
 * Snapshot strict du catalogue Supabase.
 * Ce chemin n'utilise ni le cache ni les replis locaux du site public :
 * une erreur de lecture ne doit jamais être présentée comme un audit des données live.
 */
export const supabaseBase = async (): Promise<Base> => {
  const db = getSupabase();
  if (!db) throw new Error("Data Detective production requires configured Supabase credentials.");

  const [exhibitResult, roomResult, tourResult, viewResult] = await Promise.all([
    db.from("exhibits").select("*").order("annee", { ascending: true }),
    db.from("salles").select("*").order("ordre", { ascending: true }),
    db.from("visites").select("*").order("slug", { ascending: true }),
    db.from("top_vues").select("exhibit_id,total").order("total", { ascending: false }).limit(1000),
  ]);

  if (exhibitResult.error) throw new Error(`Data Detective could not read exhibits: ${exhibitResult.error.message}`);
  if (roomResult.error) throw new Error(`Data Detective could not read salles: ${roomResult.error.message}`);
  if (tourResult.error) throw new Error(`Data Detective could not read visites: ${tourResult.error.message}`);
  if (viewResult.error) throw new Error(`Data Detective could not read top_vues: ${viewResult.error.message}`);

  if (!exhibitResult.data?.length || !roomResult.data?.length || !tourResult.data?.length) {
    throw new Error("Data Detective received an empty museum catalogue from Supabase; refusing to audit fallback data.");
  }

  return {
    exhibits: exhibitResult.data as Exhibit[],
    rooms: roomResult.data.map((room) => room.slug),
    visites: tourResult.data as Visite[],
    views: Object.fromEntries((viewResult.data ?? []).map((row) => [row.exhibit_id, row.total])),
  };
};
