"use client";

export type AnalyticsChoice = "accepted" | "rejected";

const STORAGE_KEY = "musee2046-analytics-consent";
const CONSENT_DURATION_MS = 180 * 24 * 60 * 60 * 1000;

export const ANALYTICS_CONSENT_EVENT = "musee2046:analytics-consent-change";

type StoredChoice = {
  choice: AnalyticsChoice;
  expiresAt: number;
};

export function readAnalyticsChoice(): AnalyticsChoice | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    // Support the earlier plain-string format while naturally expiring it after migration.
    if (raw === "accepted" || raw === "rejected") return raw;

    const stored = JSON.parse(raw) as Partial<StoredChoice>;
    if (
      (stored.choice !== "accepted" && stored.choice !== "rejected") ||
      typeof stored.expiresAt !== "number" ||
      stored.expiresAt <= Date.now()
    ) {
      window.localStorage.removeItem(STORAGE_KEY);
      return null;
    }

    return stored.choice;
  } catch {
    return null;
  }
}

export function saveAnalyticsChoice(choice: AnalyticsChoice): boolean {
  try {
    const stored: StoredChoice = {
      choice,
      expiresAt: Date.now() + CONSENT_DURATION_MS,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
    window.dispatchEvent(new Event(ANALYTICS_CONSENT_EVENT));
    return true;
  } catch {
    return false;
  }
}

export function hasAnalyticsConsent(): boolean {
  return readAnalyticsChoice() === "accepted";
}
