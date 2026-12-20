-- PrepPath • Supabase PostgreSQL Schema & Row Level Security Policies
-- Run this entire file in: Supabase Dashboard -> SQL Editor -> New query -> Run.
-- Safe to re-run: uses IF NOT EXISTS and DROP POLICY IF EXISTS.

-- 1. User profiles, preferences, streaks & daily goals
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

-- 2. User workspace state (active day in 90-day plan, misc preferences/metadata)
create table if not exists public.user_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  current_day integer not null default 0 check (current_day >= 0 and current_day < 90),
  extra_data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 3. DSA & SQL question progress (status, weak flag, revision schedule, complexity, mistakes, code drafts)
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

-- 4. Daily checklist completion records (90-day plan)
create table if not exists public.daily_checks (
  user_id uuid not null references auth.users(id) on delete cascade,
  day_index integer not null check (day_index >= 0 and day_index < 90),
  question_id integer not null check (question_id >= 0 and question_id < 500),
  is_completed boolean not null default false,
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, day_index, question_id)
);

-- 5. Mock test results (Infosys DSE & mixed mocks)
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

-- Indexes for fast owner queries
create index if not exists idx_question_progress_user_status on public.question_progress (user_id, status);
create index if not exists idx_question_progress_user_weak on public.question_progress (user_id) where is_weak = true;
create index if not exists idx_daily_checks_user_day on public.daily_checks (user_id, day_index);
create index if not exists idx_mock_test_results_user on public.mock_test_results (user_id, completed_at desc);

-- Auto-update updated_at trigger helper
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_user_state_updated_at on public.user_state;
create trigger trg_user_state_updated_at
  before update on public.user_state
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_question_progress_updated_at on public.question_progress;
create trigger trg_question_progress_updated_at
  before update on public.question_progress
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_daily_checks_updated_at on public.daily_checks;
create trigger trg_daily_checks_updated_at
  before update on public.daily_checks
  for each row execute function public.handle_updated_at();

-- Enable Row Level Security (RLS) on every private table
alter table public.profiles enable row level security;
alter table public.user_state enable row level security;
alter table public.question_progress enable row level security;
alter table public.daily_checks enable row level security;
alter table public.mock_test_results enable row level security;

-- Owner-only policies: profiles
drop policy if exists "profiles_owner_all" on public.profiles;
create policy "profiles_owner_all" on public.profiles
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Owner-only policies: user_state
drop policy if exists "user_state_owner_all" on public.user_state;
create policy "user_state_owner_all" on public.user_state
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Owner-only policies: question_progress
drop policy if exists "question_progress_owner_all" on public.question_progress;
create policy "question_progress_owner_all" on public.question_progress
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Owner-only policies: daily_checks
drop policy if exists "daily_checks_owner_all" on public.daily_checks;
create policy "daily_checks_owner_all" on public.daily_checks
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Owner-only policies: mock_test_results
drop policy if exists "mock_test_results_owner_all" on public.mock_test_results;
create policy "mock_test_results_owner_all" on public.mock_test_results
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Revoke anonymous access explicitly (defense in depth)
revoke all on public.profiles from anon;
revoke all on public.user_state from anon;
revoke all on public.question_progress from anon;
revoke all on public.daily_checks from anon;
revoke all on public.mock_test_results from anon;
