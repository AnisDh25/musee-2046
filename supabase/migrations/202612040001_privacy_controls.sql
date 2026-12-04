-- Musée 2046 — privacy controls migration
-- Apply once to the existing Supabase project before deploying the matching application code.

alter table public.livre_or
  add column if not exists publication_consent boolean not null default false,
  add column if not exists publication_consent_at timestamptz,
  add column if not exists privacy_policy_version text;

-- Do not expose raw view events to public visitors.
drop policy if exists "lecture publique" on public.vues;
drop policy if exists "vue publique" on public.vues;
create policy "vue publique" on public.vues
  for insert with check (true);

revoke select on public.vues from anon, authenticated;

-- Expose only aggregated counts through the view.
grant select on public.top_vues to anon, authenticated;
alter view public.top_vues reset (security_invoker);
