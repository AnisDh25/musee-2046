"use client";

import { useEffect, useState } from "react";
import { enregistrerVue } from "@/app/actions";
import {
  ANALYTICS_CONSENT_EVENT,
  hasAnalyticsConsent,
} from "@/lib/analytics-consent";

/** Compte une vue uniquement après le choix explicite d'autoriser la mesure d'audience. */
export function ViewTracker({ id }: { id: string }) {
  const [consent, setConsent] = useState(false);

  useEffect(() => {
    const sync = () => setConsent(hasAnalyticsConsent());
    sync();
    window.addEventListener(ANALYTICS_CONSENT_EVENT, sync);
    return () => window.removeEventListener(ANALYTICS_CONSENT_EVENT, sync);
  }, []);

  useEffect(() => {
    if (!consent) return;

    const key = `vue-${id}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // En cas d'indisponibilité du stockage de session, la mesure reste autorisée
      // par le choix explicite déjà enregistré dans localStorage.
    }

    enregistrerVue(id).catch(() => {});
  }, [consent, id]);

  return null;
}
