"use client";

import { useEffect } from "react";
import { enregistrerVue } from "@/app/actions";

/** Compte une vue anonyme par exposition et par session de navigation. */
export function ViewTracker({ id }: { id: string }) {
  useEffect(() => {
    const key = `vue-${id}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {}
    enregistrerVue(id).catch(() => {});
  }, [id]);
  return null;
}
