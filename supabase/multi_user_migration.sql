-- PrepPath • Non-Destructive Multi-User Migration (Supabase PostgreSQL)
-- Run this entire file in: Supabase Dashboard -> SQL Editor -> New query -> Run.
-- Safe to run on top of supabase/schema.sql:
--   - Does NOT drop, truncate, or delete any existing tables or practice records.
--   - Preserves all existing owner accounts and data.
--   - Splits RLS into explicit SELECT / INSERT / UPDATE / DELETE policies using auth.uid().
--   - Adds a shared read-only `study_questions` table for authenticated students.
--   - Adds an auto-profile trigger so every new verified student gets a `profiles` row.

-- 1. Ensure all private tables exist (no-op if already created)
create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  name text not null default 'User',
  org text not null default '',
  headline text not null default '',
  avatar text not null default '',
  theme text not null default 'light' check (theme in ('light', 'dark', 'system')),
  accent text not null default 'emerald' check (accent in ('emerald', 'ocean', 'violet', 'amber', 'rose')),
  links jsonb not null default '{}'::jsonb,
  daily_goal_minutes integer not null default 90 check (daily_goal_minutes >= 0 and daily_goal_minutes <= 1440),
  streak_count integer not null default 0 check (streak_count >= 0),
  last_active_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  current_day integer not null default 0 check (current_day >= 0 and current_day < 90),
  extra_data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.question_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id integer not null check (question_id >= 0 and question_id < 500),
  category text not null default 'dsa' check (category in ('dsa', 'sql')),
  status smallint not null default 0 check (status in (0, 1, 2)),
  is_weak boolean not null default false,
  time_complexity text not null default '',
  mistake_note text not null default '',
  review_at bigint,
  review_round smallint not null default 0 check (review_round >= 0 and review_round <= 10),
  drafts jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, question_id)
);

create table if not exists public.daily_checks (
  user_id uuid not null references auth.users(id) on delete cascade,
  day_index integer not null check (day_index >= 0 and day_index < 90),
  question_id integer not null check (question_id >= 0 and question_id < 500),
  is_completed boolean not null default false,
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, day_index, question_id)
);

create table if not exists public.mock_test_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  mock_key text not null,
  title text not null,
  score integer check (score is null or (score >= 0 and score <= 100)),
  duration_minutes integer check (duration_minutes is null or (duration_minutes >= 0 and duration_minutes <= 600)),
  notes text not null default '',
  completed_at timestamptz not null default now(),
  unique (user_id, mock_key)
);

-- 2. Shared read-only study materials / coding question bank (accessible to all authenticated students)
create table if not exists public.study_questions (
  question_id integer primary key check (question_id >= 0 and question_id < 500),
  topic text not null,
  category text not null default 'dsa' check (category in ('dsa', 'sql')),
  title text not null,
  leetcode_title text not null default '',
  leetcode_slug text not null default '',
  updated_at timestamptz not null default now()
);

-- 3. Auto-create a profile row on signup using metadata full name (non-destructive: ON CONFLICT DO NOTHING)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text;
begin
  v_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    initcap(replace(replace(replace(split_part(coalesce(new.email, 'user'), '@', 1), '.', ' '), '_', ' '), '-', ' ')),
    'Student'
  );
  insert into public.profiles (user_id, email, name)
  values (new.id, lower(coalesce(new.email, '')), left(v_name, 120))
  on conflict (user_id) do nothing;

  insert into public.user_state (user_id, current_day)
  values (new.id, 0)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 4. Enable Row Level Security on ALL tables (never disable RLS)
alter table public.profiles enable row level security;
alter table public.user_state enable row level security;
alter table public.question_progress enable row level security;
alter table public.daily_checks enable row level security;
alter table public.mock_test_results enable row level security;
alter table public.study_questions enable row level security;

-- 5. Remove old combined/owner-only policies safely
drop policy if exists "profiles_owner_all" on public.profiles;
drop policy if exists "user_state_owner_all" on public.user_state;
drop policy if exists "question_progress_owner_all" on public.question_progress;
drop policy if exists "daily_checks_owner_all" on public.daily_checks;
drop policy if exists "mock_test_results_owner_all" on public.mock_test_results;

-- 6. Explicit per-action multi-user isolation policies (every user accesses ONLY their own rows)

-- profiles
drop policy if exists "profiles_select_own" on public.profiles;
drop policy if exists "profiles_insert_own" on public.profiles;
drop policy if exists "profiles_update_own" on public.profiles;
drop policy if exists "profiles_delete_own" on public.profiles;
create policy "profiles_select_own" on public.profiles for select to authenticated using (auth.uid() = user_id);
create policy "profiles_insert_own" on public.profiles for insert to authenticated with check (auth.uid() = user_id);
create policy "profiles_update_own" on public.profiles for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "profiles_delete_own" on public.profiles for delete to authenticated using (auth.uid() = user_id);

-- user_state
drop policy if exists "user_state_select_own" on public.user_state;
drop policy if exists "user_state_insert_own" on public.user_state;
drop policy if exists "user_state_update_own" on public.user_state;
drop policy if exists "user_state_delete_own" on public.user_state;
create policy "user_state_select_own" on public.user_state for select to authenticated using (auth.uid() = user_id);
create policy "user_state_insert_own" on public.user_state for insert to authenticated with check (auth.uid() = user_id);
create policy "user_state_update_own" on public.user_state for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "user_state_delete_own" on public.user_state for delete to authenticated using (auth.uid() = user_id);

-- question_progress
drop policy if exists "question_progress_select_own" on public.question_progress;
drop policy if exists "question_progress_insert_own" on public.question_progress;
drop policy if exists "question_progress_update_own" on public.question_progress;
drop policy if exists "question_progress_delete_own" on public.question_progress;
create policy "question_progress_select_own" on public.question_progress for select to authenticated using (auth.uid() = user_id);
create policy "question_progress_insert_own" on public.question_progress for insert to authenticated with check (auth.uid() = user_id);
create policy "question_progress_update_own" on public.question_progress for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "question_progress_delete_own" on public.question_progress for delete to authenticated using (auth.uid() = user_id);

-- daily_checks
drop policy if exists "daily_checks_select_own" on public.daily_checks;
drop policy if exists "daily_checks_insert_own" on public.daily_checks;
drop policy if exists "daily_checks_update_own" on public.daily_checks;
drop policy if exists "daily_checks_delete_own" on public.daily_checks;
create policy "daily_checks_select_own" on public.daily_checks for select to authenticated using (auth.uid() = user_id);
create policy "daily_checks_insert_own" on public.daily_checks for insert to authenticated with check (auth.uid() = user_id);
create policy "daily_checks_update_own" on public.daily_checks for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "daily_checks_delete_own" on public.daily_checks for delete to authenticated using (auth.uid() = user_id);

-- mock_test_results
drop policy if exists "mock_test_results_select_own" on public.mock_test_results;
drop policy if exists "mock_test_results_insert_own" on public.mock_test_results;
drop policy if exists "mock_test_results_update_own" on public.mock_test_results;
drop policy if exists "mock_test_results_delete_own" on public.mock_test_results;
create policy "mock_test_results_select_own" on public.mock_test_results for select to authenticated using (auth.uid() = user_id);
create policy "mock_test_results_insert_own" on public.mock_test_results for insert to authenticated with check (auth.uid() = user_id);
create policy "mock_test_results_update_own" on public.mock_test_results for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "mock_test_results_delete_own" on public.mock_test_results for delete to authenticated using (auth.uid() = user_id);

-- study_questions (shared READ-ONLY for all authenticated students; normal users CANNOT insert/update/delete)
drop policy if exists "study_questions_read_authenticated" on public.study_questions;
create policy "study_questions_read_authenticated"
  on public.study_questions
  for select
  to authenticated
  using (true);

-- 7. Explicitly revoke anonymous access on all private & shared tables
revoke all on public.profiles from anon;
revoke all on public.user_state from anon;
revoke all on public.question_progress from anon;
revoke all on public.daily_checks from anon;
revoke all on public.mock_test_results from anon;
revoke all on public.study_questions from anon;

-- Ensure normal authenticated students can only SELECT from shared study_questions (no INSERT/UPDATE/DELETE)
revoke insert, update, delete, truncate on public.study_questions from authenticated;
grant select on public.study_questions to authenticated;
