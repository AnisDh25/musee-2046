-- Musée 2046: versioned consent proof and no direct public access to raw audience events.
-- Apply this migration to the production Supabase project before deploying the matching code.

create table if not exists public.analytics_consent_logs (
  id uuid primary key,
  choice text not null check (choice in ('accepted', 'rejected')),
  policy_version text not null,
  recorded_at timestamptz not null default now()
);

alter table public.analytics_consent_logs enable row level security;
revoke all on public.analytics_consent_logs from public, anon, authenticated;
grant select, insert, delete on public.analytics_consent_logs to service_role;

drop policy if exists "vue publique" on public.vues;
drop policy if exists "lecture publique" on public.vues;
revoke all on public.vues from public, anon, authenticated;
grant select, insert, delete on public.vues to service_role;

-- Publish only the aggregate view, never the underlying event rows.
grant select on public.top_vues to anon, authenticated, service_role;

create index if not exists livre_or_retention_idx on public.livre_or(created_at);
create index if not exists vues_retention_idx on public.vues(created_at);
create index if not exists escape_scores_retention_idx on public.escape_scores(created_at);
create index if not exists analytics_consent_logs_retention_idx on public.analytics_consent_logs(recorded_at);
