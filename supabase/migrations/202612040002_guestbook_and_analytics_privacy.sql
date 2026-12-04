-- Privacy hardening for existing Supabase installations.
-- Apply this migration before deploying the application version that uses it.

alter table public.livre_or
  add column if not exists publication_consent boolean not null default false,
  add column if not exists publication_consent_at timestamptz,
  add column if not exists privacy_policy_version text;

alter table public.livre_or enable row level security;
-- Legacy raw visit-event table is migrated below and then removed.

-- Existing records default to no public-display consent and are therefore hidden.
drop policy if exists "lecture publique" on public.livre_or;
drop policy if exists "signature publique" on public.livre_or;
drop policy if exists "lecture publique consentie" on public.livre_or;

-- Public roles cannot query or write the base table. The filtered view exposes only
-- entries with publication consent and only the fields displayed by the guestbook.
revoke all privileges on table public.livre_or from public, anon, authenticated;
grant insert on public.livre_or to service_role;

create or replace view public.livre_or_public as
  select id, pseudo, message, created_at
  from public.livre_or
  where publication_consent = true
  order by created_at desc;

revoke all privileges on public.livre_or_public from public, anon, authenticated;
grant select on public.livre_or_public to anon, authenticated;
alter view public.livre_or_public reset (security_invoker);

-- Replace per-visit event storage with aggregate counts only.
-- Carry forward historical totals, then delete the raw event history.
drop view if exists public.top_vues;

create table if not exists public.vues_totaux (
  exhibit_id text primary key references public.exhibits(id) on delete cascade,
  total      bigint not null default 0 check (total >= 0)
);
alter table public.vues_totaux enable row level security;

do language plpgsql
'begin
  if to_regclass(''public.vues'') is not null then
    insert into public.vues_totaux (exhibit_id, total)
    select exhibit_id, count(*)::bigint
    from public.vues
    group by exhibit_id
    on conflict (exhibit_id)
    do update set total = public.vues_totaux.total + excluded.total;

    execute ''drop table public.vues'';
  end if;
end;';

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
