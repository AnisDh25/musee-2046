"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { markRestored } from "./memory-store";

/**
 * Enveloppe une œuvre : après un délai d'inactivité aléatoire, le souvenir s'efface
 * (flou + gris). Survol, focus ou toucher le restaure.
 */
export function FadingMemory({
  id,
  children,
  className = "",
  minDelay = 10000,
  maxDelay = 25000,
  disableFade = false,
}: {
  id: string;
  children: ReactNode;
  className?: string;
  minDelay?: number;
  maxDelay?: number;
  disableFade?: boolean;
}) {
  const [faded, setFaded] = useState(false);
  const [flash, setFlash] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hovering = useRef(false);

  const schedule = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    const delay = minDelay + Math.random() * (maxDelay - minDelay);
    timer.current = setTimeout(() => {
      if (!hovering.current) setFaded(true);
    }, delay);
  }, [minDelay, maxDelay]);

  useEffect(() => {
    if (!disableFade) schedule();
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [schedule, disableFade]);

  const restore = () => {
    if (disableFade) return;
    hovering.current = true;
    if (faded) {
      setFaded(false);
      setFlash(true);
      markRestored(id);
      setTimeout(() => setFlash(false), 800);
    }
  };
  const leave = () => {
    if (disableFade) return;
    hovering.current = false;
    schedule();
  };

  return (
    <div
      className={`memory ${className}`}
      data-faded={disableFade ? false : faded}
      data-restored={flash}
      onPointerEnter={restore}
      onPointerLeave={leave}
      onFocusCapture={restore}
      onBlurCapture={leave}
      onTouchStart={restore}
    >
      {children}
    </div>
  );
}
