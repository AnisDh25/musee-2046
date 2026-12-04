import { timingSafeEqual } from "node:crypto";

import { mcpHandler } from "@/lib/mcp";
import { TOKEN_PREFIX, verifyPersonalToken } from "@/lib/mcp-tokens";

const RATE_WINDOW_MS = 60_000;
const RATE_LIMIT = 60;
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function safeEqual(left: string, right: string): boolean {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

function unauthorized(): Response {
  return Response.json(
    { error: "unauthorized" },
    {
      status: 401,
      headers: {
        "www-authenticate": 'Bearer realm="musee-2046-mcp"',
      },
    },
  );
}

function rateLimited(resetAt: number): Response {
  const retryAfter = Math.max(1, Math.ceil((resetAt - Date.now()) / 1000));
  return Response.json(
    { error: "rate_limited" },
    { status: 429, headers: { "retry-after": String(retryAfter) } },
  );
}

function checkRateLimit(key: string): Response | null {
  const now = Date.now();
  const current = rateBuckets.get(key);
  if (!current || current.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
    if (rateBuckets.size > 1000) {
      for (const [k, bucket] of rateBuckets) if (bucket.resetAt <= now) rateBuckets.delete(k);
    }
    return null;
  }
  if (current.count >= RATE_LIMIT) return rateLimited(current.resetAt);
  current.count += 1;
  return null;
}

type Caller = { kind: "shared" } | { kind: "user"; userId: string };

/** Jeton partagé de l'équipe (MCP_AUTH_TOKEN) ou jeton personnel approuvé par un administrateur. */
async function checkAuth(request: Request): Promise<Caller | Response> {
  const header = request.headers.get("authorization") ?? "";
  const match = /^Bearer (\S+)$/.exec(header);
  if (!match) return unauthorized();
  const token = match[1];

  if (token.startsWith(TOKEN_PREFIX)) {
    const userId = await verifyPersonalToken(token).catch(() => null);
    return userId ? { kind: "user", userId } : unauthorized();
  }

  const expected = process.env.MCP_AUTH_TOKEN;
  if (expected && safeEqual(token, expected)) return { kind: "shared" };
  return unauthorized();
}

function withCors(response: Response): Response {
  const headers = new Headers(response.headers);
  headers.set("access-control-allow-origin", "*");
  headers.set("access-control-expose-headers", "mcp-session-id, mcp-protocol-version");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

async function handle(request: Request): Promise<Response> {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  const limited = checkRateLimit(`mcp:${ip}`);
  if (limited) return withCors(limited);

  const caller = await checkAuth(request);
  if (caller instanceof Response) return withCors(caller);

  // Le titulaire d'un jeton personnel est transmis aux outils (signature du livre d'or sous son compte).
  const response = await mcpHandler.fetch(request, {
    authInfo: {
      token: "redacted",
      clientId: caller.kind === "user" ? `user:${caller.userId}` : "shared",
      scopes: ["read", "write"],
      extra: caller.kind === "user" ? { userId: caller.userId } : {},
    },
  });
  return withCors(response);
}

export const GET = handle;
export const POST = handle;
export const DELETE = handle;

export async function OPTIONS(): Promise<Response> {
  return new Response(null, {
    status: 204,
    headers: {
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET,POST,DELETE,OPTIONS",
      "access-control-allow-headers":
        "content-type, authorization, accept, mcp-protocol-version, mcp-session-id, last-event-id",
      "access-control-max-age": "86400",
    },
  });
}
