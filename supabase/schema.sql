create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
begin
  if not exists (select 1 from pg_type where typname = 'department_type') then
    create type public.department_type as enum ('education', 'mission');
  end if;

  if not exists (select 1 from pg_type where typname = 'education_role') then
    create type public.education_role as enum ('pastor', 'director', 'teacher', 'student');
  end if;

  if not exists (select 1 from pg_type where typname = 'mission_role') then
    create type public.mission_role as enum ('executive', 'member');
  end if;

  if not exists (select 1 from pg_type where typname = 'admin_scope_role') then
    create type public.admin_scope_role as enum ('main_admin', 'mission_admin', 'education_admin');
  end if;

  if not exists (select 1 from pg_type where typname = 'member_state') then
    create type public.member_state as enum ('pending', 'active', 'inactive');
  end if;

  if not exists (select 1 from pg_type where typname = 'sermon_service') then
    create type public.sermon_service as enum ('morning', 'afternoon');
  end if;

  if not exists (select 1 from pg_type where typname = 'content_status') then
    create type public.content_status as enum ('draft', 'pending', 'processing', 'done', 'published', 'archived', 'error');
  end if;

  if not exists (select 1 from pg_type where typname = 'attendance_status') then
    create type public.attendance_status as enum ('present', 'absent', 'late', 'excused');
  end if;

  if not exists (select 1 from pg_type where typname = 'vote_status') then
    create type public.vote_status as enum ('draft', 'open', 'closed', 'archived');
  end if;

  if not exists (select 1 from pg_type where typname = 'vote_choice_type') then
    create type public.vote_choice_type as enum ('single_choice', 'multiple_choice');
  end if;

  if not exists (select 1 from pg_type where typname = 'dues_status') then
    create type public.dues_status as enum ('unpaid', 'paid', 'waived');
  end if;
end $$;

create table if not exists public.departments (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  type public.department_type not null,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.members (
  id uuid primary key default gen_random_uuid(),
  public_token uuid not null default gen_random_uuid() unique,
  name text not null,
  phone text,
  education_department_id uuid references public.departments(id) on delete set null,
  mission_department_id uuid references public.departments(id) on delete set null,
  education_role public.education_role,
  mission_role public.mission_role,
  state public.member_state not null default 'pending',
  note text not null default '',
  is_profile_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint members_phone_unique unique (phone),
  constraint members_role_department_check check (
    (education_department_id is null and education_role is null)
    or (education_department_id is not null)
  )
);

create table if not exists public.member_devices (
  id uuid primary key default gen_random_uuid(),
  member_id uuid references public.members(id) on delete cascade,
  device_fingerprint text not null unique,
  device_label text not null default '',
  last_seen_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.member_admin_roles (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.members(id) on delete cascade,
  role public.admin_scope_role not null,
  department_id uuid references public.departments(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (member_id, role, department_id)
);

create table if not exists public.sermons (
  id uuid primary key default gen_random_uuid(),
  week text not null,
  service public.sermon_service not null,
  bible_reference text not null,
  sermon_title text not null default '',
  sermon_points text not null default '',
  sermon_summary jsonb,
  sermon_raw_text text not null default '',
  passage text not null default '',
  questions jsonb,
  meditations jsonb,
  card_verse text not null default '',
  source_prompt jsonb,
  status public.content_status not null default 'draft',
  published_at timestamptz,
  created_by_member_id uuid references public.members(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (week, service)
);

create table if not exists public.daily_devotions (
  id uuid primary key default gen_random_uuid(),
  devotion_date date not null unique,
  title text not null,
  bible_reference text not null default '',
  passage text not null default '',
  summary text not null default '',
  reflection_question text not null default '',
  prayer_text text not null default '',
  status public.content_status not null default 'draft',
  created_by_member_id uuid references public.members(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.bible_reading_plans (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.bible_reading_plan_entries (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.bible_reading_plans(id) on delete cascade,
  day_index integer not null,
  bible_reference text not null,
  title text not null default '',
  created_at timestamptz not null default now(),
  unique (plan_id, day_index)
);

create table if not exists public.bible_reading_checks (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.members(id) on delete cascade,
  plan_entry_id uuid not null references public.bible_reading_plan_entries(id) on delete cascade,
  checked_at timestamptz not null default now(),
  note text not null default '',
  unique (member_id, plan_entry_id)
);

create table if not exists public.department_attendance_sessions (
  id uuid primary key default gen_random_uuid(),
  department_id uuid not null references public.departments(id) on delete cascade,
  attendance_date date not null,
  title text not null default '',
  note text not null default '',
  created_by_member_id uuid references public.members(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (department_id, attendance_date)
);

create table if not exists public.department_attendance_records (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.department_attendance_sessions(id) on delete cascade,
  member_id uuid not null references public.members(id) on delete cascade,
  status public.attendance_status not null default 'present',
  note text not null default '',
  checked_by_member_id uuid references public.members(id) on delete set null,
  checked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (session_id, member_id)
);

create table if not exists public.mission_votes (
  id uuid primary key default gen_random_uuid(),
  department_id uuid not null references public.departments(id) on delete cascade,
  title text not null,
  description text not null default '',
  choice_type public.vote_choice_type not null default 'single_choice',
  status public.vote_status not null default 'draft',
  starts_at timestamptz,
  ends_at timestamptz,
  created_by_member_id uuid references public.members(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.mission_vote_options (
  id uuid primary key default gen_random_uuid(),
  vote_id uuid not null references public.mission_votes(id) on delete cascade,
  label text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.mission_vote_responses (
  id uuid primary key default gen_random_uuid(),
  vote_id uuid not null references public.mission_votes(id) on delete cascade,
  option_id uuid not null references public.mission_vote_options(id) on delete cascade,
  member_id uuid not null references public.members(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (vote_id, option_id, member_id)
);

create table if not exists public.mission_dues (
  id uuid primary key default gen_random_uuid(),
  department_id uuid not null references public.departments(id) on delete cascade,
  member_id uuid not null references public.members(id) on delete cascade,
  dues_month date not null,
  amount integer not null default 0 check (amount >= 0),
  status public.dues_status not null default 'unpaid',
  paid_at timestamptz,
  note text not null default '',
  created_by_member_id uuid references public.members(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (department_id, member_id, dues_month)
);

create table if not exists public.cell_groups (
  id uuid primary key default gen_random_uuid(),
  department_id uuid not null references public.departments(id) on delete cascade,
  active_week text not null,
  group_no integer not null,
  group_name text not null,
  leader_member_id uuid references public.members(id) on delete set null,
  is_active boolean not null default true,
  created_by_member_id uuid references public.members(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (department_id, active_week, group_no)
);

create table if not exists public.cell_group_members (
  id uuid primary key default gen_random_uuid(),
  cell_group_id uuid not null references public.cell_groups(id) on delete cascade,
  member_id uuid not null references public.members(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (cell_group_id, member_id)
);

create table if not exists public.cell_sessions (
  id uuid primary key default gen_random_uuid(),
  cell_group_id uuid not null references public.cell_groups(id) on delete cascade,
  week text not null,
  sermon_id uuid references public.sermons(id) on delete set null,
  notice text not null default '',
  is_active boolean not null default true,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  created_by_member_id uuid references public.members(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.cell_session_notes (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.cell_sessions(id) on delete cascade,
  member_id uuid not null references public.members(id) on delete cascade,
  prayer_note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (session_id, member_id)
);

insert into public.departments (code, name, type, sort_order)
values
  ('edu_infant', '영아부', 'education', 10),
  ('edu_toddler', '유아부', 'education', 20),
  ('edu_elementary', '초등부', 'education', 30),
  ('edu_youth', '중고등부', 'education', 40),
  ('edu_young_adult_1', '1청년부', 'education', 50),
  ('edu_young_adult_2', '2청년부', 'education', 60),
  ('mis_m_34', '남 3,4 선교회', 'mission', 110),
  ('mis_m_5', '남 5선교회', 'mission', 120),
  ('mis_m_6', '남 6선교회', 'mission', 130),
  ('mis_m_78', '남 7,8선교회', 'mission', 140),
  ('mis_w_34', '여 3,4선교회', 'mission', 210),
  ('mis_w_5', '여 5선교회', 'mission', 220),
  ('mis_w_6', '여 6선교회', 'mission', 230),
  ('mis_w_7', '여 7선교회', 'mission', 240),
  ('mis_w_8', '여 8선교회', 'mission', 250)
on conflict (code) do update
set
  name = excluded.name,
  type = excluded.type,
  sort_order = excluded.sort_order,
  updated_at = now();

create index if not exists idx_members_education_department_id on public.members (education_department_id);
create index if not exists idx_members_mission_department_id on public.members (mission_department_id);
create index if not exists idx_members_state on public.members (state);
create index if not exists idx_sermons_status on public.sermons (status);
create index if not exists idx_sermons_week on public.sermons (week);
create index if not exists idx_attendance_sessions_department_date on public.department_attendance_sessions (department_id, attendance_date desc);
create index if not exists idx_attendance_records_session on public.department_attendance_records (session_id);
create index if not exists idx_mission_votes_department on public.mission_votes (department_id, status);
create index if not exists idx_cell_groups_department_week on public.cell_groups (department_id, active_week);
create index if not exists idx_cell_sessions_group_week on public.cell_sessions (cell_group_id, week);

drop trigger if exists trg_departments_updated_at on public.departments;
create trigger trg_departments_updated_at
before update on public.departments
for each row execute function public.set_updated_at();

drop trigger if exists trg_members_updated_at on public.members;
create trigger trg_members_updated_at
before update on public.members
for each row execute function public.set_updated_at();

drop trigger if exists trg_member_devices_updated_at on public.member_devices;
create trigger trg_member_devices_updated_at
before update on public.member_devices
for each row execute function public.set_updated_at();

drop trigger if exists trg_member_admin_roles_updated_at on public.member_admin_roles;
create trigger trg_member_admin_roles_updated_at
before update on public.member_admin_roles
for each row execute function public.set_updated_at();

drop trigger if exists trg_sermons_updated_at on public.sermons;
create trigger trg_sermons_updated_at
before update on public.sermons
for each row execute function public.set_updated_at();

drop trigger if exists trg_daily_devotions_updated_at on public.daily_devotions;
create trigger trg_daily_devotions_updated_at
before update on public.daily_devotions
for each row execute function public.set_updated_at();

drop trigger if exists trg_bible_reading_plans_updated_at on public.bible_reading_plans;
create trigger trg_bible_reading_plans_updated_at
before update on public.bible_reading_plans
for each row execute function public.set_updated_at();

drop trigger if exists trg_department_attendance_sessions_updated_at on public.department_attendance_sessions;
create trigger trg_department_attendance_sessions_updated_at
before update on public.department_attendance_sessions
for each row execute function public.set_updated_at();

drop trigger if exists trg_department_attendance_records_updated_at on public.department_attendance_records;
create trigger trg_department_attendance_records_updated_at
before update on public.department_attendance_records
for each row execute function public.set_updated_at();

drop trigger if exists trg_mission_votes_updated_at on public.mission_votes;
create trigger trg_mission_votes_updated_at
before update on public.mission_votes
for each row execute function public.set_updated_at();

drop trigger if exists trg_mission_dues_updated_at on public.mission_dues;
create trigger trg_mission_dues_updated_at
before update on public.mission_dues
for each row execute function public.set_updated_at();

drop trigger if exists trg_cell_groups_updated_at on public.cell_groups;
create trigger trg_cell_groups_updated_at
before update on public.cell_groups
for each row execute function public.set_updated_at();

drop trigger if exists trg_cell_sessions_updated_at on public.cell_sessions;
create trigger trg_cell_sessions_updated_at
before update on public.cell_sessions
for each row execute function public.set_updated_at();

drop trigger if exists trg_cell_session_notes_updated_at on public.cell_session_notes;
create trigger trg_cell_session_notes_updated_at
before update on public.cell_session_notes
for each row execute function public.set_updated_at();

alter table public.departments enable row level security;
alter table public.members enable row level security;
alter table public.member_devices enable row level security;
alter table public.member_admin_roles enable row level security;
alter table public.sermons enable row level security;
alter table public.daily_devotions enable row level security;
alter table public.bible_reading_plans enable row level security;
alter table public.bible_reading_plan_entries enable row level security;
alter table public.bible_reading_checks enable row level security;
alter table public.department_attendance_sessions enable row level security;
alter table public.department_attendance_records enable row level security;
alter table public.mission_votes enable row level security;
alter table public.mission_vote_options enable row level security;
alter table public.mission_vote_responses enable row level security;
alter table public.mission_dues enable row level security;
alter table public.cell_groups enable row level security;
alter table public.cell_group_members enable row level security;
alter table public.cell_sessions enable row level security;
alter table public.cell_session_notes enable row level security;

drop policy if exists departments_public_read on public.departments;
create policy departments_public_read
on public.departments
for select
to anon, authenticated
using (is_active = true);

drop policy if exists sermons_public_read on public.sermons;
create policy sermons_public_read
on public.sermons
for select
to anon, authenticated
using (status in ('done', 'published'));

drop policy if exists daily_devotions_public_read on public.daily_devotions;
create policy daily_devotions_public_read
on public.daily_devotions
for select
to anon, authenticated
using (status in ('done', 'published'));

drop policy if exists bible_reading_plans_public_read on public.bible_reading_plans;
create policy bible_reading_plans_public_read
on public.bible_reading_plans
for select
to anon, authenticated
using (is_active = true);

drop policy if exists bible_reading_plan_entries_public_read on public.bible_reading_plan_entries;
create policy bible_reading_plan_entries_public_read
on public.bible_reading_plan_entries
for select
to anon, authenticated
using (true);

drop policy if exists member_devices_no_direct_access on public.member_devices;
create policy member_devices_no_direct_access
on public.member_devices
for select
to authenticated
using (false);

drop policy if exists members_no_direct_access on public.members;
create policy members_no_direct_access
on public.members
for select
to authenticated
using (false);

drop policy if exists member_admin_roles_no_direct_access on public.member_admin_roles;
create policy member_admin_roles_no_direct_access
on public.member_admin_roles
for select
to authenticated
using (false);

drop policy if exists attendance_sessions_no_direct_access on public.department_attendance_sessions;
create policy attendance_sessions_no_direct_access
on public.department_attendance_sessions
for select
to authenticated
using (false);

drop policy if exists attendance_records_no_direct_access on public.department_attendance_records;
create policy attendance_records_no_direct_access
on public.department_attendance_records
for select
to authenticated
using (false);

drop policy if exists mission_votes_no_direct_access on public.mission_votes;
create policy mission_votes_no_direct_access
on public.mission_votes
for select
to authenticated
using (false);

drop policy if exists mission_vote_options_no_direct_access on public.mission_vote_options;
create policy mission_vote_options_no_direct_access
on public.mission_vote_options
for select
to authenticated
using (false);

drop policy if exists mission_vote_responses_no_direct_access on public.mission_vote_responses;
create policy mission_vote_responses_no_direct_access
on public.mission_vote_responses
for select
to authenticated
using (false);

drop policy if exists mission_dues_no_direct_access on public.mission_dues;
create policy mission_dues_no_direct_access
on public.mission_dues
for select
to authenticated
using (false);

drop policy if exists cell_groups_no_direct_access on public.cell_groups;
create policy cell_groups_no_direct_access
on public.cell_groups
for select
to authenticated
using (false);

drop policy if exists cell_group_members_no_direct_access on public.cell_group_members;
create policy cell_group_members_no_direct_access
on public.cell_group_members
for select
to authenticated
using (false);

drop policy if exists cell_sessions_no_direct_access on public.cell_sessions;
create policy cell_sessions_no_direct_access
on public.cell_sessions
for select
to authenticated
using (false);

drop policy if exists cell_session_notes_no_direct_access on public.cell_session_notes;
create policy cell_session_notes_no_direct_access
on public.cell_session_notes
for select
to authenticated
using (false);

