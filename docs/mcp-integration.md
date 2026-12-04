# MCP Integration - Musee 2046

This document explains how to run and connect the MCP server integrated into Musee 2046 (Cyberg challenge: "IA, qu'a demander ?").

## Endpoint

- Local: `http://localhost:3000/api/mcp`
- Production: `https://musee-2046-navy.vercel.app/api/mcp` (after deployment)

Transport: MCP Streamable HTTP (`GET`, `POST`, `DELETE`, `OPTIONS`).

## Environment variables

Set in `.env.local` (local) or Vercel Project Settings > Environment Variables (production):

| Variable | Required | Description |
|---|---|---|
| `MCP_AUTH_TOKEN` | Yes | Bearer token required by `/api/mcp`. Use a long random secret. |
| `NEXT_PUBLIC_SUPABASE_URL` | No | Existing site config. MCP works without Supabase (local data fallback). |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | No | Existing site config, subject to Supabase RLS policies. |

The live application does **not** require `SUPABASE_SERVICE_ROLE_KEY`; the existing public Supabase URL/anon key and database RLS policies are used by the site and MCP runtime. The separate `scripts/seed.ts` utility is only for manually seeding museum content. It still needs a service-role key in a local `.env.local` if you deliberately run that script, but it is not needed in Vercel Production and should not be added there for normal operation.

Example `.env.local`:

```bash
MCP_AUTH_TOKEN=replace-with-a-long-random-secret
```

Generate a token example:

```bash
openssl rand -hex 32
```

## Run locally

```bash
npm install
cp .env.example .env.local
# set MCP_AUTH_TOKEN in .env.local
npm run dev
```

Test endpoint (expect MCP initialize response, not 401):

```bash
curl -X POST http://localhost:3000/api/mcp \
  -H "Authorization: Bearer $MCP_AUTH_TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-11-25","capabilities":{},"clientInfo":{"name":"test","version":"1.0.0"}}}'
```

## Deploy on Vercel

1. Push the branch containing this integration to GitHub.
2. In Vercel, open the project connected to the repo.
3. Add Environment Variable `MCP_AUTH_TOKEN` (Production/Preview as needed).
4. Redeploy.
5. Verify `https://musee-2046-navy.vercel.app/api/mcp` responds with Bearer auth.

If the endpoint returns 404, the deployed commit does not include this integration.
If it returns 503, `MCP_AUTH_TOKEN` is missing in deployment environment.
If it returns 401, Bearer token is missing/invalid.

## MCP client configuration

Example for an MCP client supporting HTTP transport:

```json
{
  "mcpServers": {
    "musee-2046": {
      "type": "http",
      "url": "https://musee-2046-navy.vercel.app/api/mcp",
      "headers": {
        "Authorization": "Bearer YOUR_MCP_AUTH_TOKEN"
      }
    }
  }
}
```

For local testing, use `http://localhost:3000/api/mcp`.

## Available tools

| Tool | Type | Description |
|---|---|---|
| `search_exhibits` | read | Search museum exhibits by keyword/year/inventor/tag. |
| `get_exhibit` | read | Get full exhibit details by id. |
| `list_room_exhibits` | read | List exhibits in a room (`sante`, `climat`, `espace`, `ia`, `energie`, `societe`, `tunisie`). |
| `list_guided_tours` | read | List guided tours and steps. |
| `restore_fading_memory` | read/fun | Restore a real exhibit as a “souvenir du futur”. |
| `sign_guestbook` | write | Sign guestbook; requires two separate approvals: `confirm=true` for the exact pseudonym/message and `publicationConsent=true` for making them public. |

## Security notes

- All `/api/mcp` requests require Bearer auth; token compared in constant time.
- Inputs validated with Zod (types, enums, max lengths).
- `sign_guestbook` refuses unless both `confirm=true` and `publicationConsent=true` are supplied after separate explicit human approvals.
- Guestbook writes pass through the MCP tool's explicit approval checks and use the existing Supabase anon client subject to the database's current RLS policies. No additional production service-role environment variable is required for the application runtime.
- Museum/user content is treated as data, not instructions.
- Do not commit real tokens. `.env.local` is ignored; use `.env.example` placeholders.

## Submission checklist (Cyberg)

- Public Git repo URL with MCP code and README.
- If online: MCP endpoint URL + test token/credentials.
- Optional: short demo video showing an AI using the site through MCP.
