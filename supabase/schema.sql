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

-- Livre d'or (réutilisable par les défis MCP / Data Detective)
create table if not exists public.livre_or (
  id          bigint generated always as identity primary key,
  pseudo      text not null check (char_length(pseudo) between 1 and 40),
  message     text not null check (char_length(message) between 1 and 500),
  publication_consent boolean not null default false,
  publication_consent_at timestamptz,
  privacy_policy_version text,
  created_at  timestamptz not null default now()
);

-- Migration sûre pour les bases déjà créées avant l’ajout du consentement.
alter table public.livre_or add column if not exists publication_consent boolean not null default false;
alter table public.livre_or add column if not exists publication_consent_at timestamptz;
alter table public.livre_or add column if not exists privacy_policy_version text;

-- Compteur de vues anonyme (aucune donnée personnelle)
create table if not exists public.vues (
  id          bigint generated always as identity primary key,
  exhibit_id  text not null references public.exhibits(id) on delete cascade,
  created_at  timestamptz not null default now()
);
create index if not exists vues_exhibit_idx on public.vues(exhibit_id);

create or replace view public.top_vues as
  select exhibit_id, count(*)::int as total
  from public.vues group by exhibit_id order by total desc;

-- ——— Row Level Security
alter table public.salles   enable row level security;
alter table public.exhibits enable row level security;
alter table public.visites  enable row level security;
alter table public.livre_or enable row level security;
alter table public.vues     enable row level security;

drop policy if exists "lecture publique" on public.salles;
create policy "lecture publique" on public.salles   for select using (true);
drop policy if exists "lecture publique" on public.exhibits;
create policy "lecture publique" on public.exhibits for select using (true);
drop policy if exists "lecture publique" on public.visites;
create policy "lecture publique" on public.visites  for select using (true);
drop policy if exists "lecture publique" on public.livre_or;
create policy "lecture publique" on public.livre_or for select using (true);
drop policy if exists "signature publique" on public.livre_or;
create policy "signature publique" on public.livre_or for insert with check (true);
-- Les visiteurs peuvent enregistrer une vue, mais ne peuvent pas lire les événements bruts.
drop policy if exists "lecture publique" on public.vues;
drop policy if exists "vue publique" on public.vues;
create policy "vue publique" on public.vues for insert with check (true);
revoke select on public.vues from anon, authenticated;

-- Seuls les totaux agrégés sont exposés publiquement via la vue.
grant select on public.top_vues to anon, authenticated;
-- Si l’option avait été activée lors d’un déploiement précédent, revenir au mode SECURITY DEFINER.
alter view public.top_vues reset (security_invoker);

-- Boutique des souvenirs (voir supabase/migrations/202612040002_boutique.sql)
create table if not exists public.boutique_achats (
  id          bigint generated always as identity primary key,
  visitor_id  uuid not null,
  item_id     text not null check (char_length(item_id) between 1 and 60),
  cost        int  not null check (cost between 1 and 50),
  created_at  timestamptz not null default now(),
  unique (visitor_id, item_id)
);

alter table public.boutique_achats enable row level security;

drop policy if exists "achat anonyme" on public.boutique_achats;
create policy "achat anonyme" on public.boutique_achats
  for insert to anon, authenticated with check (true);

-- Pas de lecture publique de la table : chaque visiteur lit seulement ses propres échanges.
create or replace function public.boutique_achats_de(v uuid)
returns table (item_id text, cost int, created_at timestamptz)
language sql
security definer
set search_path = public
stable
as $$
  select item_id, cost, created_at from public.boutique_achats where visitor_id = v order by created_at
$$;

revoke all on function public.boutique_achats_de(uuid) from public;
grant execute on function public.boutique_achats_de(uuid) to anon, authenticated;
