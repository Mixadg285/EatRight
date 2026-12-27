-- Run in the Supabase SQL editor. Safe to run again, and safe on an existing
-- user_profiles table: it never deletes rows or
-- changes saved values. Run it again after an update that adds columns.
-- If the unique index fails, two rows share a clerk_id; resolve those first.

create table if not exists public.user_profiles (
  id bigint generated always as identity primary key,
  clerk_id text not null,
  email text unique,
  age integer not null,
  gender text not null,
  height_cm numeric not null,
  weight_kg numeric not null,
  activity_level text not null,
  dietary_preference text not null,
  weight_goal text not null,
  prefer_local_food boolean not null default false,
  allergies text[] not null default '{}',
  halal_only boolean not null default false,
  created_at timestamptz not null default now()
);

-- For tables created before these columns existed.
alter table public.user_profiles
  add column if not exists allergies text[] not null default '{}',
  add column if not exists halal_only boolean not null default false;

-- The API saves with "on conflict (clerk_id)", which needs this index.
create unique index if not exists user_profiles_clerk_id_key
  on public.user_profiles (clerk_id);

-- No policies on purpose: only the API's service role key can reach this table.
alter table public.user_profiles enable row level security;
