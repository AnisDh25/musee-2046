"use client";

export type AnalyticsChoice = "accepted" | "rejected";

const STORAGE_KEY = "musee2046-analytics-consent";
export const ANALYTICS_CONSENT_EVENT = "musee2046:analytics-consent-change";

export function readAnalyticsChoice(): AnalyticsChoice | null {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === "accepted" || value === "rejected" ? value : null;
  } catch {
    return null;
  }
}

export function saveAnalyticsChoice(choice: AnalyticsChoice): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, choice);
    window.dispatchEvent(new Event(ANALYTICS_CONSENT_EVENT));
    return true;
  } catch {
    return false;
  }
}

export function hasAnalyticsConsent(): boolean {
  return readAnalyticsChoice() === "accepted";
}
