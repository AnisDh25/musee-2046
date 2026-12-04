import { connection } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { getAdminSupabase } from "@/lib/supabase-server";

function safeEqual(actual: string, expected: string): boolean {
  const left = Buffer.from(actual);
  const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
}

export async function GET(request: Request) {
  await connection(); // toujours exécuté à la demande, jamais mis en cache
  const expected = process.env.MUSEE_STATS_ACCESS_TOKEN;
  if (!expected || !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return Response.json({ error: "NOT_CONFIGURED" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
  const match = /^Bearer (.+)$/.exec(request.headers.get("authorization") ?? "");
  if (!match || !safeEqual(match[1], expected)) {
    return Response.json({ error: "UNAUTHORIZED" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  }
  try {
    const db = getAdminSupabase();
    const [count, top, latest] = await Promise.all([
      db.from("vues").select("id", { count: "exact", head: true }),
      db.from("top_vues").select("exhibit_id,total").order("total", { ascending: false }).limit(20),
      db.from("vues").select("exhibit_id,created_at").order("created_at", { ascending: false }).limit(1),
    ]);
    const error = count.error ?? top.error ?? latest.error;
    if (error) throw error;
    return Response.json({
      totalViews: count.count ?? 0,
      topViews: top.data ?? [],
      lastView: latest.data?.[0] ?? null,
    }, { headers: { "Cache-Control": "no-store, max-age=0" } });
  } catch {
    return Response.json({ error: "STATS_UNAVAILABLE" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
