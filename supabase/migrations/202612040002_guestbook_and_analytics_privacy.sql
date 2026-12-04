-- Privacy hardening for existing Supabase installations.
-- Apply this migration before deploying the application version that uses it.

alter table public.livre_or
  add column if not exists publication_consent boolean not null default false,
  add column if not exists publication_consent_at timestamptz,
  add column if not exists privacy_policy_version text;

alter table public.livre_or enable row level security;
alter table public.vues enable row level security;

-- Existing records default to no public-display consent and are therefore hidden.
drop policy if exists "lecture publique" on public.livre_or;
drop policy if exists "signature publique" on public.livre_or;
drop policy if exists "lecture publique consentie" on public.livre_or;
create policy "lecture publique consentie" on public.livre_or
  for select to anon, authenticated
  using (publication_consent = true);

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

-- Do not expose raw view events. The aggregate view remains the only public statistic.
drop policy if exists "lecture publique" on public.vues;
drop policy if exists "vue publique" on public.vues;
create policy "vue publique" on public.vues
  for insert to anon, authenticated with check (true);

revoke select on public.vues from anon, authenticated;
grant insert (exhibit_id) on public.vues to anon, authenticated;
grant select on public.top_vues to anon, authenticated;
alter view public.top_vues reset (security_invoker);
