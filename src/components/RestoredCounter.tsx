"use client";

import { useSyncExternalStore } from "react";
import { getRestored, RESTORED_EVENT } from "./memory-store";

function subscribe(cb: () => void) {
  window.addEventListener(RESTORED_EVENT, cb);
  return () => window.removeEventListener(RESTORED_EVENT, cb);
}

export function RestoredCounter({ total, label }: { total: number; label: string }) {
  const n = useSyncExternalStore(subscribe, () => getRestored().length, () => 0);

  return (
    <p
      className="hidden items-center gap-2 rounded-full bg-white/5 px-3 py-1 text-xs text-brume md:flex"
      aria-live="polite"
    >
      <span aria-hidden="true">✨</span>
      <span>
        <strong className="text-lune">{Math.min(n, total)}</strong> / {total} {label}
      </span>
    </p>
  );
}
