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
      className="me-2 hidden items-center gap-2 rounded-full border border-white/10 px-3 py-1 font-mono text-xs text-stone-200/80 min-[1800px]:flex"
      aria-live="polite"
    >
            <span>
        <strong className="text-brass-500">{Math.min(n, total)}</strong> / {total} {label}
      </span>
    </p>
  );
}
