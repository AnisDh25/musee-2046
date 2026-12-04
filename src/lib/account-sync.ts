"use client";

// Synchronisation navigateur ⇄ compte (jetons mémoire et achats de la boutique).
import { listerAchats } from "@/app/boutique-actions";
import { synchroniserProgression } from "@/app/compte-actions";
import { getVisitorId, saveAchats } from "./boutique-client";
import {
  emptyMemoryChipProfile,
  getMemoryChipSnapshot,
  MEMORY_CHIP_PROFILE_KEY,
  parseMemoryChipProfile,
  saveMemoryChipProfile,
} from "./memory-chips";

/** Envoie la progression locale au compte et récupère la version fusionnée. Renvoie false si non connecté. */
export async function syncProgress() {
  const local = parseMemoryChipProfile(getMemoryChipSnapshot());
  const merged = await synchroniserProgression({
    claimedIds: local.claimedIds,
    claimedEscapeStages: local.claimedEscapeStages,
    picks: local.picks,
  });
  if (!merged) return false;
  const now = parseMemoryChipProfile(getMemoryChipSnapshot());
  const same =
    now.chips === merged.chips &&
    now.picks === merged.picks &&
    now.claimedIds.length === merged.claimedIds.length &&
    now.claimedEscapeStages.length === merged.claimedEscapeStages.length;
  if (!same) {
    saveMemoryChipProfile({
      ...now,
      chips: merged.chips,
      picks: merged.picks,
      claimedIds: merged.claimedIds,
      claimedEscapeStages: merged.claimedEscapeStages,
    });
  }
  return true;
}

/** Recharge la liste des achats (ceux du compte si connecté). */
export async function syncPurchases() {
  const res = await listerAchats(getVisitorId());
  if (res.source === "compte") saveAchats(res.achats);
  return res.source;
}

/** À la déconnexion : l'appareil repart d'une progression vierge pour la personne suivante. */
export function clearLocalAccountData() {
  try {
    localStorage.setItem(MEMORY_CHIP_PROFILE_KEY, JSON.stringify(emptyMemoryChipProfile()));
    localStorage.removeItem("musee2046-boutique");
    localStorage.removeItem("musee2046-certificat-nom");
    window.dispatchEvent(new Event("musee2046:memory-roulette"));
    window.dispatchEvent(new Event("musee2046:boutique"));
  } catch {}
}
