-- ShaadiStories public RSVP hardening migration
-- Apply after schema.sql in the Supabase SQL editor.
create table if not exists public.rsvp_rate_limits (
  ip_hash text not null,
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  window_started_at timestamptz not null default now(),
  request_count integer not null default 1 check (request_count >= 0),
  primary key (ip_hash, invitation_id)
);
alter table public.rsvp_rate_limits enable row level security;
revoke all on public.rsvp_rate_limits from anon, authenticated, public;
grant all on public.rsvp_rate_limits to service_role;
grant select, insert on public.rsvps to service_role;

create or replace function public.consume_rsvp_rate_limit(
  p_ip_hash text,
  p_invitation_id uuid,
  p_limit integer default 5,
  p_window_seconds integer default 600
) returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_row public.rsvp_rate_limits%rowtype;
begin
  insert into public.rsvp_rate_limits(ip_hash, invitation_id, window_started_at, request_count)
  values (p_ip_hash, p_invitation_id, now(), 1)
  on conflict (ip_hash, invitation_id) do nothing;

  select * into current_row
  from public.rsvp_rate_limits
  where ip_hash = p_ip_hash and invitation_id = p_invitation_id
  for update;

  if current_row.window_started_at <= now() - make_interval(secs => p_window_seconds) then
    update public.rsvp_rate_limits
    set window_started_at = now(), request_count = 1
    where ip_hash = p_ip_hash and invitation_id = p_invitation_id;
    return true;
  end if;

  if current_row.request_count >= p_limit then
    return false;
  end if;

  update public.rsvp_rate_limits
  set request_count = request_count + 1
  where ip_hash = p_ip_hash and invitation_id = p_invitation_id;
  return true;
end;
$$;

revoke all on function public.consume_rsvp_rate_limit(text, uuid, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_rsvp_rate_limit(text, uuid, integer, integer) to service_role;

-- All public RSVP inserts must pass through the Edge Function, which validates
-- the invitation, applies per-IP throttling, and uses the service role.
drop policy if exists "Guests can submit RSVP to published invitations" on public.rsvps;
revoke insert on public.rsvps from anon, authenticated;
grant select on public.rsvps to authenticated;

drop policy if exists "Owners can delete RSVP responses" on public.rsvps;
create policy "Owners can delete RSVP responses" on public.rsvps
for delete to authenticated
using (exists (
  select 1 from public.invitations i
  where i.id = public.rsvps.invitation_id and i.owner_id = auth.uid()
));
