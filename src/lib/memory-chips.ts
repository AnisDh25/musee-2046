export const MEMORY_CHIP_PROFILE_KEY = "musee2046-memory-roulette";
export const MEMORY_CHIP_PROFILE_EVENT = "musee2046:memory-roulette";

export type MemoryChipProfile = {
  chips: number;
  picks: number;
  claimedIds: string[];
  claimedEscapeStages: number[];
  lastRoom: string | null;
  lastExhibit: string | null;
};

export const emptyMemoryChipProfile = (): MemoryChipProfile => ({
  chips: 0,
  picks: 0,
  claimedIds: [],
  claimedEscapeStages: [],
  lastRoom: null,
  lastExhibit: null,
});

const EMPTY_SNAPSHOT = JSON.stringify(emptyMemoryChipProfile());

export function getMemoryChipSnapshot() {
  try {
    return localStorage.getItem(MEMORY_CHIP_PROFILE_KEY) ?? EMPTY_SNAPSHOT;
  } catch {
    return EMPTY_SNAPSHOT;
  }
}

export function parseMemoryChipProfile(snapshot: string): MemoryChipProfile {
  try {
    const value = JSON.parse(snapshot) as Partial<MemoryChipProfile> | null;
    if (!value || typeof value !== "object") return emptyMemoryChipProfile();
    return {
      chips: Number.isFinite(value.chips) ? Math.max(0, Number(value.chips)) : 0,
      picks: Number.isFinite(value.picks) ? Math.max(0, Number(value.picks)) : 0,
      claimedIds: Array.isArray(value.claimedIds) ? value.claimedIds.filter((id): id is string => typeof id === "string") : [],
      claimedEscapeStages: Array.isArray(value.claimedEscapeStages)
        ? [...new Set(value.claimedEscapeStages.filter((id): id is number => Number.isInteger(id) && id > 0))]
        : [],
      lastRoom: typeof value.lastRoom === "string" ? value.lastRoom : null,
      lastExhibit: typeof value.lastExhibit === "string" ? value.lastExhibit : null,
    };
  } catch {
    return emptyMemoryChipProfile();
  }
}

export function subscribeMemoryChipProfile(callback: () => void) {
  window.addEventListener(MEMORY_CHIP_PROFILE_EVENT, callback);
  const onStorage = (event: StorageEvent) => {
    if (event.key === MEMORY_CHIP_PROFILE_KEY || event.key === null) callback();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(MEMORY_CHIP_PROFILE_EVENT, callback);
    window.removeEventListener("storage", onStorage);
  };
}

export function saveMemoryChipProfile(profile: MemoryChipProfile) {
  try {
    localStorage.setItem(MEMORY_CHIP_PROFILE_KEY, JSON.stringify(profile));
    window.dispatchEvent(new Event(MEMORY_CHIP_PROFILE_EVENT));
  } catch {}
}

// Les jetons ne se gagnent qu'avec un compte (état fourni par useAccount).
let chipAccount = false;
export function setChipAccount(loggedIn: boolean) {
  chipAccount = loggedIn;
}
export const canEarnChips = () => chipAccount;

/** Award one virtual memory chip per distinct Cyber Escape stage (logged-in visitors only). */
export function awardEscapeStages(stageIds: number[]) {
  if (!chipAccount) return 0;
  const profile = parseMemoryChipProfile(getMemoryChipSnapshot());
  const claimed = new Set(profile.claimedEscapeStages);
  const newlyClaimed = [...new Set(stageIds.filter((id) => Number.isInteger(id) && id > 0))].filter((id) => !claimed.has(id));
  if (!newlyClaimed.length) return 0;

  saveMemoryChipProfile({
    ...profile,
    chips: profile.chips + newlyClaimed.length,
    claimedEscapeStages: [...profile.claimedEscapeStages, ...newlyClaimed],
  });
  return newlyClaimed.length;
}

export function hasEscapeStageReward(stageId: number) {
  return parseMemoryChipProfile(getMemoryChipSnapshot()).claimedEscapeStages.includes(stageId);
}
