-- Add YouTube soundtrack clip boundaries to invitations.
alter table public.invitations
  add column if not exists music_start_seconds integer not null default 0 check (music_start_seconds >= 0),
  add column if not exists music_end_seconds integer not null default 60 check (music_end_seconds >= 0);
