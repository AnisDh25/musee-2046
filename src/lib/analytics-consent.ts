"use client";

export type AnalyticsChoice = "accepted" | "rejected";

const STORAGE_KEY = "musee2046-analytics-consent";
const POLICY_VERSION = "2.0";
const CONSENT_DURATION_MS = 180 * 24 * 60 * 60 * 1000;

export const ANALYTICS_CONSENT_EVENT = "musee2046:analytics-consent-change";

type StoredChoice = {
  choice: AnalyticsChoice;
  expiresAt: number;
  policyVersion: string;
};

export function readAnalyticsChoice(): AnalyticsChoice | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const stored = JSON.parse(raw) as Partial<StoredChoice>;
    if (
      stored.policyVersion !== POLICY_VERSION ||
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
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
      choice,
      expiresAt: Date.now() + CONSENT_DURATION_MS,
      policyVersion: POLICY_VERSION,
    } satisfies StoredChoice));
    window.dispatchEvent(new Event(ANALYTICS_CONSENT_EVENT));
    return true;
  } catch {
    return false;
  }
}

export function hasAnalyticsConsent(): boolean {
  return readAnalyticsChoice() === "accepted";
}
