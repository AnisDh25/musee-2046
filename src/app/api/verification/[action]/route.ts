import { connection, type NextRequest } from "next/server";
import { z } from "zod";
import { getService, verificationMode } from "@/verification/instance";
import type { Decision } from "@/verification/types";
import { adminForAction } from "@/lib/supabase-server";

// API du moteur de vérification (Data Detective).
//   GET  /api/verification/targets   résultats vérifiables
//   GET  /api/verification/history   décisions + journal d'audit
//   POST /api/verification/inspect   { targetId }                  étape 1 — provenance
//   POST /api/verification/validate  { targetId }                  étape 2 — détection
//   POST /api/verification/simulate  { anomalyId, input? }         étape 3 — simulation (aucune écriture)
//   POST /api/verification/decide    { anomalyId, decision, justification, fingerprint, input? }
//   POST /api/verification/restore   { decisionId }                annulation d'une correction
//   POST /api/verification/reset     {}                            rejoue la démo (mode demo uniquement)
// L'auteur d'une action est toujours « visitor » : il n'est jamais fourni par le client.

const ACTOR = "visitor";
const id = z.string().trim().min(1).max(160);
const text = z.string().max(1000);

const POST_BODIES = {
  inspect: z.object({ targetId: id }),
  validate: z.object({ targetId: id }),
  simulate: z.object({ anomalyId: id, input: text.nullish() }),
  decide: z.object({
    anomalyId: id,
    decision: z.enum(["accept", "defer"]),
    justification: text,
    fingerprint: id,
    input: text.nullish(),
  }),
  restore: z.object({ decisionId: id }),
  reset: z.object({}),
} as const;
type PostAction = keyof typeof POST_BODIES;

const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
const fail = (status: number, error: string, message: string) => json({ ok: false, error, message }, status);

// Limiteur très simple (mémoire de l'instance) : le moteur écrit dans le store à chaque appel.
const hits = new Map<string, number[]>();
function limited(req: NextRequest): boolean {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < 60_000)) hits.delete(k);
  return recent.length > 90;
}

const HTTP_STATUS: Record<string, number> = {
  ANOMALY_NOT_FOUND: 404, NOT_FOUND: 404,
  STALE_SIMULATION: 409, ALREADY_RESOLVED: 409, ID_TAKEN: 409,
  JUSTIFICATION_REQUIRED: 422, NO_CORRECTION: 422, INPUT_REQUIRED: 422, INPUT_INVALID: 422,
};

/** Les informations d'annulation (copies d'enregistrements) restent côté serveur. */
const slim = (d: Decision) => {
  const { undo, ...rest } = d;
  return { ...rest, restorable: undo !== null };
};

export async function GET(_req: NextRequest, { params }: { params: Promise<{ action: string }> }) {
  await connection();
  const { action } = await params;
  try {
    const svc = await getService();
    if (action === "targets") return json({ ok: true, mode: verificationMode(), targets: svc.targets(), isAdmin: Boolean(await adminForAction()) });
    if (action === "history") {
      const h = await svc.history();
      const restored = new Set(h.audit.filter((e) => e.action === "correction.restored").map((e) => String(e.details.decisionId)));
      return json({
        ok: true,
        decisions: h.decisions.slice(0, 50).map((d) => ({ ...slim(d), restored: restored.has(d.id) })),
        audit: h.audit.slice(0, 80).map((e) => {
          const { undo: _undo, ...details } = e.details;
          void _undo;
          return { ...e, details };
        }),
      });
    }
    return fail(404, "UNKNOWN_ACTION", "Action inconnue.");
  } catch (e) {
    console.error("[verification] GET", action, e);
    return fail(500, "INTERNAL", "Erreur interne du moteur de vérification.");
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ action: string }> }) {
  const { action } = await params;
  if (!(action in POST_BODIES)) return fail(404, "UNKNOWN_ACTION", "Action inconnue.");
  if (limited(req)) return fail(429, "RATE_LIMITED", "Trop de requêtes : réessayez dans une minute.");

  const parsed = POST_BODIES[action as PostAction].safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail(400, "BAD_REQUEST", "Requête invalide.");
  const body = parsed.data as Record<string, string | null | undefined>;

  try {
    const adminSession = ["decide", "restore", "reset"].includes(action) ? await adminForAction() : null;
    if (["decide", "restore", "reset"].includes(action) && !adminSession) {
      return fail(401, "UNAUTHORIZED", "Connectez-vous avec un compte administrateur et validez la MFA.");
    }
    const adminActor = adminSession?.user.id ?? ACTOR;
    const svc = await getService();
    switch (action as PostAction) {
      case "inspect":
        return json({ ok: true, ...(await svc.inspect(body.targetId!, ACTOR)) });
      case "validate":
        return json({ ok: true, anomalies: await svc.validate(body.targetId!, ACTOR) });
      case "simulate": {
        const sim = await svc.simulate(body.anomalyId!, body.input, ACTOR);
        return sim ? json({ ok: true, simulation: sim }) : fail(404, "ANOMALY_NOT_FOUND", "Anomalie introuvable.");
      }
      case "decide": {
        const r = await svc.decide({
          anomalyId: body.anomalyId!,
          decision: body.decision as "accept" | "defer",
          justification: body.justification!,
          fingerprint: body.fingerprint!,
          input: body.input,
          actor: adminActor,
        });
        return r.ok
          ? json({ ok: true, decision: slim(r.decision), newValue: r.newValue })
          : fail(HTTP_STATUS[r.code] ?? 400, r.code, r.message);
      }
      case "restore": {
        const r = await svc.restore(body.decisionId!, adminActor);
        return r.ok ? json({ ok: true, message: r.message }) : fail(409, "NOT_RESTORABLE", r.message);
      }
      case "reset":
        if (verificationMode() !== "demo") return fail(403, "FORBIDDEN", "La réinitialisation n'est disponible qu'en mode démo.");
        await svc.reset(adminActor);
        return json({ ok: true });
    }
  } catch (e) {
    console.error("[verification] POST", action, e);
    return fail(500, "INTERNAL", "Erreur interne du moteur de vérification.");
  }
}
