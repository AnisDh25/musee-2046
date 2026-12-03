import { timingSafeEqual } from "node:crypto";

import { mcpHandler } from "@/lib/mcp";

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

function checkAuth(request: Request): Response | null {
  const expected = process.env.MCP_AUTH_TOKEN;
  if (!expected) {
    return Response.json(
      { error: "MCP_AUTH_TOKEN is not configured on the server" },
      { status: 503 },
    );
  }

  const header = request.headers.get("authorization") ?? "";
  const match = /^Bearer (.+)$/.exec(header);
  if (!match || !safeEqual(match[1], expected)) {
    return unauthorized();
  }
  return null;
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
  const authError = checkAuth(request);
  if (authError) return withCors(authError);

  // The MCP handler is web-standard; pass auth through for observability.
  const response = await mcpHandler.fetch(request, {
    authInfo: { token: "redacted", clientId: "bearer-client", scopes: ["read", "write"] },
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
