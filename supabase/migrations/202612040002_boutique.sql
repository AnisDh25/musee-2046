-- Musée 2046 — Boutique des souvenirs : échanges de jetons mémoire (virtuels, sans valeur monétaire).
-- Identifiant de visiteur anonyme (UUID aléatoire généré dans le navigateur), aucune donnée personnelle.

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
