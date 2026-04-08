-- brAIn Database Schema for Supabase
-- Run this in Supabase SQL Editor (Dashboard → SQL Editor → New Query)

-- Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text,
  onboarded boolean default false,
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;
create policy "Users can read own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Users can insert own profile" on public.profiles for insert with check (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, name)
  values (new.id, new.raw_user_meta_data->>'name');
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Nodes
create table if not exists public.nodes (
  id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null,
  category text not null,
  description text,
  tags jsonb default '[]',
  x real,
  y real,
  weight integer default 1,
  is_hub boolean default false,
  last_referenced timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  primary key (id, user_id)
);

alter table public.nodes enable row level security;
create policy "Users can read own nodes" on public.nodes for select using (auth.uid() = user_id);
create policy "Users can insert own nodes" on public.nodes for insert with check (auth.uid() = user_id);
create policy "Users can update own nodes" on public.nodes for update using (auth.uid() = user_id);
create policy "Users can delete own nodes" on public.nodes for delete using (auth.uid() = user_id);

-- Edges
create table if not exists public.edges (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  source_id text not null,
  target_id text not null,
  strength real default 1.0,
  label text,
  description text,
  edge_type text,
  created_at timestamptz default now(),
  unique(user_id, source_id, target_id)
);

alter table public.edges enable row level security;
create policy "Users can read own edges" on public.edges for select using (auth.uid() = user_id);
create policy "Users can insert own edges" on public.edges for insert with check (auth.uid() = user_id);
create policy "Users can update own edges" on public.edges for update using (auth.uid() = user_id);
create policy "Users can delete own edges" on public.edges for delete using (auth.uid() = user_id);

-- Chat Messages
create table if not exists public.chat_messages (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null,
  content text not null,
  created_at timestamptz default now()
);

alter table public.chat_messages enable row level security;
create policy "Users can read own messages" on public.chat_messages for select using (auth.uid() = user_id);
create policy "Users can insert own messages" on public.chat_messages for insert with check (auth.uid() = user_id);
create policy "Users can delete own messages" on public.chat_messages for delete using (auth.uid() = user_id);

-- Mood Log
create table if not exists public.mood_log (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  mood integer not null check (mood between 1 and 5),
  note text,
  created_at timestamptz default now()
);

alter table public.mood_log enable row level security;
create policy "Users can read own moods" on public.mood_log for select using (auth.uid() = user_id);
create policy "Users can insert own moods" on public.mood_log for insert with check (auth.uid() = user_id);
