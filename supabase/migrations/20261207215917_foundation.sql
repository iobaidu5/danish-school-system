-- M0 Foundation: shared helpers, school profile, academic years, classes, sections, subjects,
-- departments and the private photos bucket.

create extension if not exists pg_trgm with schema extensions;

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- "Today" for the school is always the Pakistan date, never the server's UTC date.
create or replace function public.today_pk()
returns date
language sql
stable
set search_path = ''
as $$
  select (now() at time zone 'Asia/Karachi')::date;
$$;

-- Placeholder until M1 adds roles and the permission matrix: any signed-in user may do anything.
-- M1 replaces the body with a lookup in role_permissions (same signature), so every policy written
-- from now on already goes through this one function.
create or replace function public.has_permission(p_module text, p_action text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null;
$$;

revoke execute on function public.has_permission(text, text) from public, anon;
grant execute on function public.has_permission(text, text) to authenticated;

-- ---------------------------------------------------------------------------
-- School profile (exactly one row)
-- ---------------------------------------------------------------------------

create table public.school_settings (
  id uuid primary key default gen_random_uuid(),
  singleton boolean not null default true unique check (singleton),
  name text not null,
  short_name text not null,
  motto text,
  address text not null,
  city text not null,
  province text not null,
  phones text[] not null default '{}',
  email text,
  owner_name text,
  owner_phone text,
  logo_path text,
  low_attendance_threshold numeric(5, 2) not null default 75
    check (low_attendance_threshold between 0 and 100),
  fee_due_day smallint not null default 10 check (fee_due_day between 1 and 28),
  receipt_prefix text not null default 'DSS-',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid default auth.uid() references auth.users on delete set null
);

comment on table public.school_settings is
  'Single row with the school''s profile, printed on receipts, payslips, DMCs and reports.';
comment on column public.school_settings.logo_path is
  'Path in the photos bucket (school/logo.*). Null means the bundled /brand/logo.png is used.';

create trigger school_settings_updated_at
  before update on public.school_settings
  for each row execute function public.set_updated_at();

alter table public.school_settings enable row level security;

-- Every signed-in user needs the school name and address (headers, printouts).
create policy "school_settings: signed-in users can read"
  on public.school_settings for select to authenticated
  using (true);

create policy "school_settings: settings editors can update"
  on public.school_settings for update to authenticated
  using (public.has_permission('settings', 'edit'))
  with check (public.has_permission('settings', 'edit'));

-- Real school details: needed in production, so they live here rather than in seed.sql.
insert into public.school_settings
  (name, short_name, motto, address, city, province, phones, owner_name, owner_phone)
values (
  'Danish School System KPK',
  'DSS',
  'Knowledge for Wisdom',
  'Near Bypass Chowk, Fizagat, Mingora, Swat',
  'Mingora, Swat',
  'Khyber Pakhtunkhwa',
  array['0344-1663626', '0345-6035775'],
  'Muhammad Yousaf',
  '0345-9470009'
)
on conflict (singleton) do nothing;

-- ---------------------------------------------------------------------------
-- Academic years
-- ---------------------------------------------------------------------------

create table public.academic_years (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  start_date date not null,
  end_date date not null,
  is_current boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid default auth.uid() references auth.users on delete set null,
  constraint academic_years_dates check (end_date > start_date)
);

-- At most one current year.
create unique index academic_years_one_current
  on public.academic_years (is_current) where is_current;

create trigger academic_years_updated_at
  before update on public.academic_years
  for each row execute function public.set_updated_at();

alter table public.academic_years enable row level security;

create policy "academic_years: view"
  on public.academic_years for select to authenticated
  using (public.has_permission('settings', 'view') or public.has_permission('students', 'view'));
create policy "academic_years: insert"
  on public.academic_years for insert to authenticated
  with check (public.has_permission('settings', 'edit'));
create policy "academic_years: update"
  on public.academic_years for update to authenticated
  using (public.has_permission('settings', 'edit'))
  with check (public.has_permission('settings', 'edit'));
create policy "academic_years: delete"
  on public.academic_years for delete to authenticated
  using (public.has_permission('settings', 'edit'));

-- Switching the current year touches two rows, so it is one atomic call.
-- Security invoker: the caller's RLS (settings/edit) applies.
create or replace function public.set_current_academic_year(p_year_id uuid)
returns void
language plpgsql
set search_path = ''
as $$
begin
  if not exists (select 1 from public.academic_years where id = p_year_id) then
    raise exception 'Academic year not found' using errcode = 'P0002';
  end if;

  update public.academic_years set is_current = false where is_current and id <> p_year_id;
  update public.academic_years set is_current = true where id = p_year_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- Classes and sections
-- ---------------------------------------------------------------------------

create table public.classes (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  -- Promotion moves students from one class to the next by sort_order.
  sort_order integer not null unique,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid default auth.uid() references auth.users on delete set null
);

create trigger classes_updated_at
  before update on public.classes
  for each row execute function public.set_updated_at();

create table public.sections (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes on delete restrict,
  name text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid default auth.uid() references auth.users on delete set null,
  constraint sections_class_name unique (class_id, name)
);

create index sections_class_id on public.sections (class_id);

create trigger sections_updated_at
  before update on public.sections
  for each row execute function public.set_updated_at();

alter table public.classes enable row level security;
alter table public.sections enable row level security;

-- Class lists are read by most modules (students, attendance, fees, exams).
create policy "classes: view"
  on public.classes for select to authenticated
  using (public.has_permission('settings', 'view') or public.has_permission('students', 'view'));
create policy "classes: insert"
  on public.classes for insert to authenticated
  with check (public.has_permission('settings', 'edit'));
create policy "classes: update"
  on public.classes for update to authenticated
  using (public.has_permission('settings', 'edit'))
  with check (public.has_permission('settings', 'edit'));
create policy "classes: delete"
  on public.classes for delete to authenticated
  using (public.has_permission('settings', 'edit'));

create policy "sections: view"
  on public.sections for select to authenticated
  using (public.has_permission('settings', 'view') or public.has_permission('students', 'view'));
create policy "sections: insert"
  on public.sections for insert to authenticated
  with check (public.has_permission('settings', 'edit'));
create policy "sections: update"
  on public.sections for update to authenticated
  using (public.has_permission('settings', 'edit'))
  with check (public.has_permission('settings', 'edit'));
create policy "sections: delete"
  on public.sections for delete to authenticated
  using (public.has_permission('settings', 'edit'));

-- ---------------------------------------------------------------------------
-- Subjects and departments
-- ---------------------------------------------------------------------------

create table public.subjects (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  code text unique,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid default auth.uid() references auth.users on delete set null
);

create trigger subjects_updated_at
  before update on public.subjects
  for each row execute function public.set_updated_at();

create table public.departments (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid default auth.uid() references auth.users on delete set null
);

create trigger departments_updated_at
  before update on public.departments
  for each row execute function public.set_updated_at();

alter table public.subjects enable row level security;
alter table public.departments enable row level security;

create policy "subjects: view"
  on public.subjects for select to authenticated
  using (
    public.has_permission('settings', 'view')
    or public.has_permission('staff', 'view')
    or public.has_permission('exams', 'view')
  );
create policy "subjects: insert"
  on public.subjects for insert to authenticated
  with check (public.has_permission('settings', 'edit'));
create policy "subjects: update"
  on public.subjects for update to authenticated
  using (public.has_permission('settings', 'edit'))
  with check (public.has_permission('settings', 'edit'));
create policy "subjects: delete"
  on public.subjects for delete to authenticated
  using (public.has_permission('settings', 'edit'));

create policy "departments: view"
  on public.departments for select to authenticated
  using (public.has_permission('settings', 'view') or public.has_permission('staff', 'view'));
create policy "departments: insert"
  on public.departments for insert to authenticated
  with check (public.has_permission('settings', 'edit'));
create policy "departments: update"
  on public.departments for update to authenticated
  using (public.has_permission('settings', 'edit'))
  with check (public.has_permission('settings', 'edit'));
create policy "departments: delete"
  on public.departments for delete to authenticated
  using (public.has_permission('settings', 'edit'));

-- Subjects as printed on the school's current DMC templates (public/assets/DMC *.docx).
insert into public.subjects (name, code) values
  ('English', 'ENG'),
  ('Urdu', 'URD'),
  ('Maths', 'MATH'),
  ('Islamiyat', 'ISL'),
  ('G.K', 'GK'),
  ('Science', 'SCI'),
  ('S.Studies', 'SST'),
  ('Physics', 'PHY'),
  ('Chemistry', 'CHEM'),
  ('Biology', 'BIO'),
  ('MQHK', 'MQHK'),
  ('Pak. Study', 'PST')
on conflict (name) do nothing;

-- ---------------------------------------------------------------------------
-- Storage: private photos bucket (students/<id>.jpg, staff/<id>.jpg, school/logo.png)
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', false, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- Which module may edit a file depends on its top folder.
create or replace function public.photo_module(p_name text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case (storage.foldername(p_name))[1]
    when 'students' then 'students'
    when 'staff' then 'staff'
    when 'school' then 'settings'
  end;
$$;

create policy "photos: signed-in users can view"
  on storage.objects for select to authenticated
  using (bucket_id = 'photos');

create policy "photos: module editors can upload"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'photos'
    and public.photo_module(name) is not null
    and public.has_permission(public.photo_module(name), 'edit')
  );

create policy "photos: module editors can replace"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'photos'
    and public.photo_module(name) is not null
    and public.has_permission(public.photo_module(name), 'edit')
  );

create policy "photos: module editors can delete"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'photos'
    and public.photo_module(name) is not null
    and public.has_permission(public.photo_module(name), 'edit')
  );
