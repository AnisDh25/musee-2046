"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import type { Locale } from "@/data/museum";
import {
  emptyMemoryChipProfile,
  getMemoryChipSnapshot,
  parseMemoryChipProfile,
  subscribeMemoryChipProfile,
} from "@/lib/memory-chips";

const EMPTY_SNAPSHOT = JSON.stringify(emptyMemoryChipProfile());

export function MemoryChipReward({
  stageId,
  lang,
  copy,
}: {
  stageId: number;
  lang: Locale;
  copy: { chipReward: string; chipAlready: string; memoryChipsLink: string };
}) {
  const snapshot = useSyncExternalStore(subscribeMemoryChipProfile, getMemoryChipSnapshot, () => EMPTY_SNAPSHOT);
  const profile = useMemo(() => parseMemoryChipProfile(snapshot), [snapshot]);
  const alreadyRewarded = profile.claimedEscapeStages.includes(stageId);

  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
      <p className={alreadyRewarded ? "text-brume" : "font-semibold text-lune"} aria-live="polite">
        {alreadyRewarded ? copy.chipAlready : copy.chipReward}
      </p>
      <Link href={`/${lang}/roue`} className="font-semibold text-white underline decoration-lune decoration-2 underline-offset-4 hover:text-lune">
        {copy.memoryChipsLink}
      </Link>
    </div>
  );
}
