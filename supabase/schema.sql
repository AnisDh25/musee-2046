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

-- Classement du Cyber Escape Challenge (voir supabase/migrations/202612040005_escape_scores.sql)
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
-- Les visiteurs peuvent enregistrer une vue, mais ne peuvent pas lire les événements bruts.
drop policy if exists "lecture publique" on public.vues;
drop policy if exists "vue publique" on public.vues;
create policy "vue publique" on public.vues for insert with check (true);
revoke select on public.vues from anon, authenticated;

-- Classement : lecture publique ; AUCUNE règle d'insertion (seul le serveur écrit, avec la clé de service)
alter table public.escape_scores enable row level security;
drop policy if exists "lecture publique" on public.escape_scores;
create policy "lecture publique" on public.escape_scores for select using (true);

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

-- Comptes visiteurs (voir supabase/migrations/202612040003_comptes.sql)

-- ——— Profils
create table if not exists public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  display_name  text not null check (char_length(display_name) between 1 and 40),
  avatar        text not null default 'explorateur' check (char_length(avatar) between 1 and 30),
  role          text not null default 'visiteur' check (role in ('visiteur', 'admin')),
  created_at    timestamptz not null default now()
);

alter table public.profiles enable row level security;
drop policy if exists "profil lisible par son propriétaire" on public.profiles;
create policy "profil lisible par son propriétaire" on public.profiles
  for select to authenticated using (id = auth.uid());
drop policy if exists "profil modifiable par son propriétaire" on public.profiles;
create policy "profil modifiable par son propriétaire" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
-- Le rôle ne peut jamais être modifié par l'utilisateur lui-même.
revoke update on public.profiles from anon, authenticated;
grant update (display_name, avatar) on public.profiles to authenticated;

-- Création automatique du profil à l'inscription.
create or replace function public.creer_profil()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    left(coalesce(nullif(trim(new.raw_user_meta_data->>'display_name'), ''), split_part(new.email, '@', 1), 'Visiteur'), 40)
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists creer_profil on auth.users;
create trigger creer_profil after insert on auth.users
  for each row execute function public.creer_profil();

-- Profils pour les comptes déjà existants (s'il y en a).
insert into public.profiles (id, display_name)
select id, left(coalesce(nullif(trim(raw_user_meta_data->>'display_name'), ''), split_part(email, '@', 1), 'Visiteur'), 40)
from auth.users
on conflict (id) do nothing;

-- ——— Progression (jetons mémoire) synchronisée entre appareils
create table if not exists public.progress (
  user_id                uuid primary key references auth.users(id) on delete cascade,
  claimed_ids            text[] not null default '{}',
  claimed_escape_stages  int[]  not null default '{}',
  picks                  int    not null default 0 check (picks >= 0),
  updated_at             timestamptz not null default now()
);
alter table public.progress enable row level security;
drop policy if exists "progression lisible par son propriétaire" on public.progress;
create policy "progression lisible par son propriétaire" on public.progress
  for select to authenticated using (user_id = auth.uid());

-- ——— Boutique : achats liés au compte
alter table public.boutique_achats
  add column if not exists user_id uuid references auth.users(id) on delete cascade;
create unique index if not exists boutique_achats_user_item
  on public.boutique_achats (user_id, item_id) where user_id is not null;
-- Les achats anonymes ne peuvent pas usurper un compte : user_id est posé uniquement par le serveur.
drop policy if exists "achat anonyme" on public.boutique_achats;
create policy "achat anonyme" on public.boutique_achats
  for insert to anon, authenticated with check (user_id is null);

-- ——— Livre d'or : modération et lien au compte
alter table public.livre_or add column if not exists masque boolean not null default false;
alter table public.livre_or add column if not exists user_id uuid references auth.users(id) on delete cascade;
drop policy if exists "lecture publique" on public.livre_or;
create policy "lecture publique" on public.livre_or for select using (not masque);
drop policy if exists "signature publique" on public.livre_or;
create policy "signature publique" on public.livre_or for insert with check (user_id is null and not masque);

-- Musée 2046 — signer le livre d'or et acheter en boutique exigent désormais un compte.
-- Les écritures passent uniquement par le serveur (clé service role) après vérification de la session :
-- on retire les droits d'écriture directs de la clé publique. La lecture publique du livre d'or est inchangée.

drop policy if exists "signature publique" on public.livre_or;
drop policy if exists "achat anonyme" on public.boutique_achats;

-- Fonction utilisée uniquement par l'ancien parcours d'achat anonyme.
revoke execute on function public.boutique_achats_de(uuid) from anon, authenticated;

-- Jetons MCP personnels (voir supabase/migrations/202612040006_mcp_tokens.sql)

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

-- ——— Data Detective : état de travail du moteur de vérification (migration 202612040007)
create table if not exists public.verification_state (
  id integer primary key check (id = 1),
  version bigint not null default 1,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.verification_state enable row level security;
revoke all on public.verification_state from anon, authenticated;
grant all on public.verification_state to service_role;

create or replace function public.verification_write_state(expected_version bigint, new_payload jsonb)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare current_version bigint;
begin
  select version into current_version
  from public.verification_state where id = 1 for update;

  if not found then
    if expected_version <> 0 then return false; end if;
    insert into public.verification_state(id, version, payload)
    values (1, 1, new_payload)
    on conflict (id) do nothing;
    if found then return true; end if;
    return false;
  end if;

  if current_version <> expected_version then return false; end if;
  update public.verification_state
  set version = current_version + 1, payload = new_payload, updated_at = now()
  where id = 1;
  return true;
end;
$$;
revoke all on function public.verification_write_state(bigint, jsonb) from public, anon, authenticated;
grant execute on function public.verification_write_state(bigint, jsonb) to service_role;

-- ——— Consentement versionné et conservation (migration 202612040008)

-- Versioned evidence of audience-measurement choices (no IP or account identifier).
create table if not exists public.analytics_consent_logs (
  id uuid primary key,
  choice text not null check (choice in ('accepted', 'rejected')),
  policy_version text not null,
  recorded_at timestamptz not null default now()
);
alter table public.analytics_consent_logs enable row level security;
revoke all on public.analytics_consent_logs from public, anon, authenticated;
grant select, insert, delete on public.analytics_consent_logs to service_role;

-- Raw audience events can only be inserted/read by trusted server-side code.
drop policy if exists "vue publique" on public.vues;
drop policy if exists "lecture publique" on public.vues;
revoke all on public.vues from public, anon, authenticated;
grant select, insert, delete on public.vues to service_role;
grant select on public.top_vues to anon, authenticated, service_role;

create index if not exists livre_or_retention_idx on public.livre_or(created_at);
create index if not exists vues_retention_idx on public.vues(created_at);
create index if not exists escape_scores_retention_idx on public.escape_scores(created_at);
create index if not exists analytics_consent_logs_retention_idx on public.analytics_consent_logs(recorded_at);
