-- Musée 2046 — schéma Supabase (Postgres)
-- Textes bilingues stockés en jsonb : {"fr": "...", "ar": "..."}

create table if not exists public.salles (
  slug        text primary key,
  nom         jsonb not null,
  description jsonb not null,
  couleur     text not null,
  icone       text not null,
  ordre       int  not null default 0
);

create table if not exists public.exhibits (
  id          text primary key,
  salle       text not null references public.salles(slug) on delete cascade,
  annee       int  not null check (annee between 2006 and 2046),
  titre       jsonb not null,
  resume      jsonb not null,
  histoire    jsonb not null,
  impact      jsonb not null,
  inventeurs  jsonb not null,
  type        text not null check (type in ('permanente', 'ephemere')),
  futur       boolean not null default false,
  tags        text[] not null default '{}'
);
create index if not exists exhibits_salle_idx on public.exhibits(salle);

create table if not exists public.visites (
  slug        text primary key,
  titre       jsonb not null,
  description jsonb not null,
  etapes      text[] not null default '{}'
);

-- Livre d'or : seules les signatures avec accord explicite de publication sont visibles publiquement.
create table if not exists public.livre_or (
  id          bigint generated always as identity primary key,
  pseudo      text not null check (char_length(pseudo) between 1 and 40),
  message     text not null check (char_length(message) between 1 and 500),
  publication_consent boolean not null default false,
  publication_consent_at timestamptz,
  privacy_policy_version text,
  created_at  timestamptz not null default now()
);

alter table public.livre_or add column if not exists publication_consent boolean not null default false;
alter table public.livre_or add column if not exists publication_consent_at timestamptz;
alter table public.livre_or add column if not exists privacy_policy_version text;

-- Mesure d'audience facultative : aucun identifiant de visiteur dans les événements applicatifs.
create table if not exists public.vues (
  id          bigint generated always as identity primary key,
  exhibit_id  text not null references public.exhibits(id) on delete cascade,
  created_at  timestamptz not null default now()
);
create index if not exists vues_exhibit_idx on public.vues(exhibit_id);

create or replace view public.top_vues as
  select exhibit_id, count(*)::int as total
  from public.vues group by exhibit_id order by total desc;

-- Public-facing projection: only signatures with publication consent are visible,
-- and internal consent metadata is never exposed through this view.
create or replace view public.livre_or_public as
  select id, pseudo, message, created_at
  from public.livre_or
  where publication_consent = true
  order by created_at desc;

-- ——— Row Level Security
alter table public.salles   enable row level security;
alter table public.exhibits enable row level security;
alter table public.visites  enable row level security;
alter table public.livre_or enable row level security;
alter table public.vues     enable row level security;

drop policy if exists "lecture publique" on public.salles;
create policy "lecture publique" on public.salles for select using (true);
drop policy if exists "lecture publique" on public.exhibits;
create policy "lecture publique" on public.exhibits for select using (true);
drop policy if exists "lecture publique" on public.visites;
create policy "lecture publique" on public.visites for select using (true);

drop policy if exists "lecture publique" on public.livre_or;
drop policy if exists "signature publique" on public.livre_or;
drop policy if exists "lecture publique consentie" on public.livre_or;

-- No direct table access for public roles. The server writes after consent checks.
revoke all privileges on table public.livre_or from public, anon, authenticated;
grant insert on public.livre_or to service_role;
revoke all privileges on public.livre_or_public from public, anon, authenticated;
grant select on public.livre_or_public to anon, authenticated;
alter view public.livre_or_public reset (security_invoker);

-- Raw view events are private; only opted-in visits are inserted and only aggregate totals are exposed.
drop policy if exists "lecture publique" on public.vues;
drop policy if exists "vue publique" on public.vues;
create policy "vue publique" on public.vues
  for insert to anon, authenticated with check (true);

revoke all privileges on table public.vues from public, anon, authenticated;
grant insert (exhibit_id) on public.vues to anon, authenticated;
grant select on public.top_vues to anon, authenticated;
alter view public.top_vues reset (security_invoker);
