import type { Simulation } from "@/verification/service";
import type { Anomaly, AuditEntry, Decision, Value } from "@/verification/types";

export type TargetInfo = { id: string; kind: string; label: { fr: string; ar: string }; rule: { fr: string; ar: string } };
export type Inspection = { target: TargetInfo; value: Value; sources: Record<string, unknown>[]; origin: { mode: string; seededAt: string | null } };
export type SlimDecision = Omit<Decision, "undo"> & { restorable: boolean; restored?: boolean };
export type History = { decisions: SlimDecision[]; audit: AuditEntry[] };
export type { Anomaly, Simulation, Value };

export class ApiError extends Error {
  constructor(readonly code: string, message: string) {
    super(message);
  }
}

/** Appel JSON vers /api/verification/<action>. Lève ApiError avec le code renvoyé par le moteur. */
export async function call<T>(action: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch("/api/verification/" + action, body === undefined
      ? { cache: "no-store" }
      : { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
  } catch {
    throw new ApiError("NETWORK", "network");
  }
  const data = (await res.json().catch(() => null)) as (T & { ok?: boolean; error?: string; message?: string }) | null;
  if (!res.ok || !data || data.ok === false) throw new ApiError(data?.error ?? "INTERNAL", data?.message ?? "error");
  return data;
}
