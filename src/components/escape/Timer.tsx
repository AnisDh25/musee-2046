"use client";

import { useEffect, useState } from "react";
import { formatDuration, type Save } from "@/lib/escape";

/**
 * Chronomètre de la partie : temps réel depuis le départ en mission, figé à la résolution de l'énigme 3.
 * Pas d'aria-live : il n'est pas annoncé chaque seconde par les lecteurs d'écran.
 */
export function Timer({ save, label }: { save: Save; label: string }) {
  const [now, setNow] = useState(() => Date.now());
  const running = Boolean(save.run) && !save.finish;

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [running]);

  if (!save.run) return null;
  const end = save.finish?.finishedAt ?? now;
  return (
    <p role="timer" aria-label={label} className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-nuit/60 px-3 py-1 text-sm">
      <span aria-hidden="true">⏱️</span>
      <span className="text-brume">{label}</span>
      <strong dir="ltr" className="font-mono text-base tabular-nums text-lune">
        {formatDuration(end - save.run.startedAt)}
      </strong>
    </p>
  );
}
