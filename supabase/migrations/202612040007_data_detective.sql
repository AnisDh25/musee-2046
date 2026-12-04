-- Data Detective : état durable du moteur de vérification (copie de travail, décisions, journal append-only).
-- Lecture et écriture réservées au serveur (clé service) ; aucune politique publique.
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
