-- Mus├®e 2046 ÔÇö sch├®ma Supabase (Postgres)
-- Textes bilingues stock├®s en jsonb : {"fr": "...", "ar": "..."}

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

-- Livre d'or (r├®utilisable par les d├®fis MCP / Data Detective)
create table if not exists public.livre_or (
  id          bigint generated always as identity primary key,
  pseudo      text not null check (char_length(pseudo) between 1 and 40),
  message     text not null check (char_length(message) between 1 and 500),
  publication_consent boolean not null default false,
  publication_consent_at timestamptz,
  privacy_policy_version text,
  created_at  timestamptz not null default now()
);

-- Migration s├╗re pour les bases d├®j├á cr├®├®es avant lÔÇÖajout du consentement.
alter table public.livre_or add column if not exists publication_consent boolean not null default false;
alter table public.livre_or add column if not exists publication_consent_at timestamptz;
alter table public.livre_or add column if not exists privacy_policy_version text;

-- Compteur de vues anonyme (aucune donn├®e personnelle)
create table if not exists public.vues (
  id          bigint generated always as identity primary key,
  exhibit_id  text not null references public.exhibits(id) on delete cascade,
  created_at  timestamptz not null default now()
);
create index if not exists vues_exhibit_idx on public.vues(exhibit_id);

create or replace view public.top_vues as
  select exhibit_id, count(*)::int as total
  from public.vues group by exhibit_id order by total desc;

-- ÔÇöÔÇöÔÇö Row Level Security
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
-- Les visiteurs peuvent enregistrer une vue, mais ne peuvent pas lire les ├®v├®nements bruts.
drop policy if exists "lecture publique" on public.vues;
drop policy if exists "vue publique" on public.vues;
create policy "vue publique" on public.vues for insert with check (true);
revoke select on public.vues from anon, authenticated;

-- Seuls les totaux agr├®g├®s sont expos├®s publiquement via la vue.
grant select on public.top_vues to anon, authenticated;
-- Si lÔÇÖoption avait ├®t├® activ├®e lors dÔÇÖun d├®ploiement pr├®c├®dent, revenir au mode SECURITY DEFINER.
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

-- Pas de lecture publique de la table : chaque visiteur lit seulement ses propres ├®changes.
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

-- ÔÇöÔÇöÔÇö Profils
create table if not exists public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  display_name  text not null check (char_length(display_name) between 1 and 40),
  avatar        text not null default 'explorateur' check (char_length(avatar) between 1 and 30),
  role          text not null default 'visiteur' check (role in ('visiteur', 'admin')),
  created_at    timestamptz not null default now()
);

alter table public.profiles enable row level security;
drop policy if exists "profil lisible par son propri├®taire" on public.profiles;
create policy "profil lisible par son propri├®taire" on public.profiles
  for select to authenticated using (id = auth.uid());
drop policy if exists "profil modifiable par son propri├®taire" on public.profiles;
create policy "profil modifiable par son propri├®taire" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
-- Le r├┤le ne peut jamais ├¬tre modifi├® par l'utilisateur lui-m├¬me.
revoke update on public.profiles from anon, authenticated;
grant update (display_name, avatar) on public.profiles to authenticated;

-- Cr├®ation automatique du profil ├á l'inscription.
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

-- Profils pour les comptes d├®j├á existants (s'il y en a).
insert into public.profiles (id, display_name)
select id, left(coalesce(nullif(trim(raw_user_meta_data->>'display_name'), ''), split_part(email, '@', 1), 'Visiteur'), 40)
from auth.users
on conflict (id) do nothing;

-- ÔÇöÔÇöÔÇö Progression (jetons m├®moire) synchronis├®e entre appareils
create table if not exists public.progress (
  user_id                uuid primary key references auth.users(id) on delete cascade,
  claimed_ids            text[] not null default '{}',
  claimed_escape_stages  int[]  not null default '{}',
  picks                  int    not null default 0 check (picks >= 0),
  updated_at             timestamptz not null default now()
);
alter table public.progress enable row level security;
drop policy if exists "progression lisible par son propri├®taire" on public.progress;
create policy "progression lisible par son propri├®taire" on public.progress
  for select to authenticated using (user_id = auth.uid());

-- ÔÇöÔÇöÔÇö Boutique : achats li├®s au compte
alter table public.boutique_achats
  add column if not exists user_id uuid references auth.users(id) on delete cascade;
create unique index if not exists boutique_achats_user_item
  on public.boutique_achats (user_id, item_id) where user_id is not null;
-- Les achats anonymes ne peuvent pas usurper un compte : user_id est pos├® uniquement par le serveur.
drop policy if exists "achat anonyme" on public.boutique_achats;
create policy "achat anonyme" on public.boutique_achats
  for insert to anon, authenticated with check (user_id is null);

-- ÔÇöÔÇöÔÇö Livre d'or : mod├®ration et lien au compte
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
