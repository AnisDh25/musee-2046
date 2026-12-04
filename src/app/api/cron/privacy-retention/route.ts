import { connection } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { getAdminSupabase } from "@/lib/supabase-server";

function safeEqual(actual: string, expected: string): boolean {
  const left = Buffer.from(actual);
  const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
}
function monthsAgo(months: number): string {
  const date = new Date();
  const day = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() - months);
  const lastDay = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
  date.setUTCDate(Math.min(day, lastDay));
  return date.toISOString();
}

export async function GET(request: Request) {
  await connection(); // toujours exécuté à la demande, jamais mis en cache
  const secret = process.env.CRON_SECRET;
  const match = /^Bearer (.+)$/.exec(request.headers.get("authorization") ?? "");
  if (!secret || !match || !safeEqual(match[1], secret)) {
    return Response.json({ error: "UNAUTHORIZED" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  }
  try {
    const db = getAdminSupabase();
    const [guestbook, views, scores, proofs] = await Promise.all([
      db.from("livre_or").delete({ count: "exact" }).lt("created_at", monthsAgo(12)),
      db.from("vues").delete({ count: "exact" }).lt("created_at", monthsAgo(13)),
      db.from("escape_scores").delete({ count: "exact" }).lt("created_at", monthsAgo(12)),
      db.from("analytics_consent_logs").delete({ count: "exact" }).lt("recorded_at", monthsAgo(25)),
    ]);
    const error = guestbook.error ?? views.error ?? scores.error ?? proofs.error;
    if (error) throw error;
    return Response.json({
      ok: true,
      deleted: {
        guestbook: guestbook.count ?? 0,
        views: views.count ?? 0,
        escapeScores: scores.count ?? 0,
        consentProofs: proofs.count ?? 0,
      },
    }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "RETENTION_JOB_FAILED" }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}
