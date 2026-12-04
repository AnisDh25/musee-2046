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

-- Mesure d'audience facultative : seuls des totaux agrégés sont conservés.
-- Aucun historique de consultation, identifiant de visiteur ou horodatage individuel.
create table if not exists public.vues_totaux (
  exhibit_id text primary key references public.exhibits(id) on delete cascade,
  total      bigint not null default 0 check (total >= 0)
);
alter table public.vues_totaux enable row level security;

drop view if exists public.top_vues;
create view public.top_vues as
  select exhibit_id, total::int as total
  from public.vues_totaux
  order by total desc;

create or replace function public.increment_vue(p_exhibit_id text)
returns void
language sql
security definer
set search_path = ''
as 'insert into public.vues_totaux (exhibit_id, total)
     values (p_exhibit_id, 1)
     on conflict (exhibit_id)
     do update set total = public.vues_totaux.total + 1';

revoke all privileges on table public.vues_totaux from public, anon, authenticated;
grant select on public.top_vues to anon, authenticated;
revoke all on function public.increment_vue(text) from public, anon, authenticated;
grant execute on function public.increment_vue(text) to service_role;
alter view public.top_vues reset (security_invoker);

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
-- Raw visit-event table is not used; aggregate table is protected above.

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

-- Only aggregate totals are publicly readable. Updates are server-only.
revoke all privileges on table public.vues_totaux from public, anon, authenticated;
grant select on public.top_vues to anon, authenticated;
revoke all on function public.increment_vue(text) from public, anon, authenticated;
grant execute on function public.increment_vue(text) to service_role;
alter view public.top_vues reset (security_invoker);
