-- Musée 2046 — comptes visiteurs : profils, progression synchronisée, achats et messages liés au compte.
-- Les opérations d'administration passent par le serveur (clé service role) après vérification
-- du rôle admin et de la double authentification ; la RLS ci-dessous protège l'accès direct.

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
