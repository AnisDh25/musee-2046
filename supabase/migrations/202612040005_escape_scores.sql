-- Classement du Cyber Escape Challenge (scores calculés et signés par le serveur).
-- Lecture publique ; AUCUNE règle d'insertion : seul le serveur écrit, avec la clé de service.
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

alter table public.escape_scores enable row level security;
drop policy if exists "lecture publique" on public.escape_scores;
create policy "lecture publique" on public.escape_scores for select using (true);
