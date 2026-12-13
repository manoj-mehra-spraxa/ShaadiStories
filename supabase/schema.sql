-- ShaadiStories / Supabase Postgres schema
create extension if not exists pgcrypto;
create table if not exists public.invitations (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  slug text not null unique,
  template text not null default 'royal',
  couple_one text not null default '',
  couple_two text not null default '',
  family_line text not null default '',
  intro text not null default '',
  wedding_date date,
  venue text not null default '',
  address text not null default '',
  story text not null default '',
  hashtag text not null default '',
  theme text not null default '#f8eee8',
  accent text not null default '#8c3948',
  cover_image text not null default '',
  music_url text not null default '',
  music_start_seconds integer not null default 0 check (music_start_seconds >= 0),
  music_end_seconds integer not null default 60 check (music_end_seconds >= 0),
  events jsonb not null default '[]'::jsonb,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists invitations_owner_idx on public.invitations(owner_id);
create index if not exists invitations_public_slug_idx on public.invitations(slug) where published=true;
create table if not exists public.rsvps (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  guest_name text not null check (char_length(guest_name) between 1 and 120),
  attendance text not null check (attendance in ('yes','maybe','no')),
  guests integer not null default 1 check (guests between 1 and 10),
  message text not null default '' check (char_length(message)<=1000),
  created_at timestamptz not null default now()
);
create index if not exists rsvps_invitation_idx on public.rsvps(invitation_id,created_at desc);
alter table public.invitations enable row level security;
alter table public.rsvps enable row level security;
drop policy if exists "Owners can read invitations" on public.invitations;
create policy "Owners can read invitations" on public.invitations for select to authenticated using (auth.uid()=owner_id);
drop policy if exists "Anyone can read published invitations" on public.invitations;
create policy "Anyone can read published invitations" on public.invitations for select to anon,authenticated using (published=true);
drop policy if exists "Owners can create invitations" on public.invitations;
create policy "Owners can create invitations" on public.invitations for insert to authenticated with check (auth.uid()=owner_id);
drop policy if exists "Owners can update invitations" on public.invitations;
create policy "Owners can update invitations" on public.invitations for update to authenticated using (auth.uid()=owner_id) with check (auth.uid()=owner_id);
drop policy if exists "Owners can delete invitations" on public.invitations;
create policy "Owners can delete invitations" on public.invitations for delete to authenticated using (auth.uid()=owner_id);
drop policy if exists "Guests can submit RSVP to published invitations" on public.rsvps;
create policy "Guests can submit RSVP to published invitations" on public.rsvps for insert to anon,authenticated with check (exists(select 1 from public.invitations i where i.id=invitation_id and i.published=true));
drop policy if exists "Owners can read RSVP responses" on public.rsvps;
create policy "Owners can read RSVP responses" on public.rsvps for select to authenticated using (exists(select 1 from public.invitations i where i.id=invitation_id and i.owner_id=auth.uid()));
-- Optional public image bucket. Keep original uploads private if they contain sensitive material.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('wedding-assets','wedding-assets',true,5242880,array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
drop policy if exists "Authenticated users upload wedding assets" on storage.objects;
create policy "Authenticated users upload wedding assets" on storage.objects for insert to authenticated with check (bucket_id='wedding-assets' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists "Public can view wedding assets" on storage.objects;
create policy "Public can view wedding assets" on storage.objects for select to anon,authenticated using (bucket_id='wedding-assets');
drop policy if exists "Owners can delete wedding assets" on storage.objects;
create policy "Owners can delete wedding assets" on storage.objects for delete to authenticated using (bucket_id='wedding-assets' and (storage.foldername(name))[1]=auth.uid()::text);
