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
  created_at  timestamptz not null default now()
);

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

-- Classement du Cyber Escape Challenge (scores calculés et signés par le serveur)
create table if not exists public.escape_scores (
  id          bigint generated always as identity primary key,
  run_id      text not null unique,
  pseudo      text not null check (char_length(pseudo) between 2 and 20),
  level       text not null check (level in ('debutant', 'normal', 'avance')),
  score       int  not null check (score >= 0),
  seconds     int  not null check (seconds >= 0),
  hints       int  not null default 0 check (hints between 0 and 200),
  errors      int  not null default 0 check (errors between 0 and 200),
  created_at  timestamptz not null default now()
);
create index if not exists escape_scores_rank_idx on public.escape_scores(level, score desc, seconds asc);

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
drop policy if exists "lecture publique" on public.vues;
create policy "lecture publique" on public.vues     for select using (true);
drop policy if exists "vue publique" on public.vues;
create policy "vue publique" on public.vues for insert with check (true);

-- Classement : lecture publique ; AUCUNE règle d'insertion (seul le serveur écrit, avec la clé de service)
alter table public.escape_scores enable row level security;
drop policy if exists "lecture publique" on public.escape_scores;
create policy "lecture publique" on public.escape_scores for select using (true);

-- La vue top_vues s'exécute avec les droits de l'appelant
alter view public.top_vues set (security_invoker = true);
