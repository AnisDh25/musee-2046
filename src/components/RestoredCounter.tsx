"use client";

import { useEffect, useState } from "react";
import { getRestored, RESTORED_EVENT } from "./memory-store";

export function RestoredCounter({ total, label }: { total: number; label: string }) {
  const [n, setN] = useState(0);

  useEffect(() => {
    setN(getRestored().length);
    const on = (e: Event) => setN((e as CustomEvent<number>).detail);
    window.addEventListener(RESTORED_EVENT, on);
    return () => window.removeEventListener(RESTORED_EVENT, on);
  }, []);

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
