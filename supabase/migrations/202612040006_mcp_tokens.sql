-- Musée 2046 — jetons MCP personnels : demandés depuis le profil, validés par un administrateur.
-- Seule l'empreinte SHA-256 du jeton est conservée ; le jeton en clair n'est montré qu'une fois à son titulaire.
-- Aucune politique publique : la table n'est lue et écrite que par le serveur (clé service role).

create table if not exists public.mcp_tokens (
  id            bigint generated always as identity primary key,
  user_id       uuid not null references auth.users(id) on delete cascade,
  reason        text not null check (char_length(reason) between 1 and 300),
  status        text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'revoked')),
  token_hash    text unique,
  token_prefix  text,
  requested_at  timestamptz not null default now(),
  decided_at    timestamptz,
  decided_by    uuid references auth.users(id) on delete set null,
  issued_at     timestamptz,
  last_used_at  timestamptz
);

-- Une seule demande ouverte (en attente ou approuvée) par compte.
create unique index if not exists mcp_tokens_open_idx on public.mcp_tokens(user_id) where status in ('pending', 'approved');
create index if not exists mcp_tokens_status_idx on public.mcp_tokens(status, requested_at desc);

alter table public.mcp_tokens enable row level security;
