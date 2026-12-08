begin;
create extension if not exists pgtap with schema extensions;

select plan(17);

-- A throwaway signed-in user; everything is rolled back at the end.
insert into auth.users (id, email, aud, role)
values ('11111111-1111-4111-8111-111111111111', 'pgtap@dss.test', 'authenticated', 'authenticated')
on conflict (id) do nothing;

-- RLS is on for every M0 table
select ok(
  (select bool_and(relrowsecurity) from pg_class
   where oid in ('public.school_settings'::regclass, 'public.academic_years'::regclass,
                 'public.classes'::regclass, 'public.sections'::regclass,
                 'public.subjects'::regclass, 'public.departments'::regclass)),
  'RLS is enabled on all foundation tables'
);

-- Reference data from the migration
select is((select count(*)::int from public.school_settings), 1, 'exactly one school profile row');
select is(
  (select name from public.school_settings), 'Danish School System KPK',
  'school profile holds the real school name'
);
select ok((select count(*) from public.subjects) >= 12, 'DMC subjects are present');

-- Only one school_settings row is allowed
select throws_ok(
  $$insert into public.school_settings (name, short_name, address, city, province)
    values ('x', 'x', 'x', 'x', 'x')$$,
  '23505', null, 'a second school profile row is rejected'
);

-- today_pk() is the Pakistan date
select is(
  public.today_pk(), (now() at time zone 'Asia/Karachi')::date, 'today_pk() uses Asia/Karachi'
);

-- Anonymous visitors see nothing
set local role anon;
select is_empty('select * from public.school_settings', 'anon cannot read school_settings');
select is_empty('select * from public.classes', 'anon cannot read classes');
select throws_ok(
  $$insert into public.classes (name, sort_order) values ('Hack', 999)$$,
  '42501', null, 'anon cannot insert classes'
);
reset role;

-- A signed-in user (M0 placeholder permissions: any signed-in user)
set local role authenticated;
set local request.jwt.claims to '{"sub": "11111111-1111-4111-8111-111111111111", "role": "authenticated"}';

select is((select count(*)::int from public.school_settings), 1, 'signed-in user reads the profile');

select lives_ok(
  $$insert into public.academic_years (name, start_date, end_date)
    values ('2090-91', '2090-04-01', '2091-03-31')$$,
  'signed-in user can add an academic year'
);

select throws_ok(
  $$insert into public.academic_years (name, start_date, end_date)
    values ('2091-92', '2092-03-31', '2091-04-01')$$,
  '23514', null, 'end date must be after start date'
);

-- Switching the current year keeps exactly one current
select lives_ok(
  $$select public.set_current_academic_year(
      (select id from public.academic_years where name = '2090-91'))$$,
  'set_current_academic_year runs'
);
select is(
  (select count(*)::int from public.academic_years where is_current), 1,
  'exactly one current year after switching'
);
select is(
  (select name from public.academic_years where is_current), '2090-91',
  'the chosen year is current'
);

-- Classes and sections
insert into public.classes (name, sort_order) values ('Test Class', 9990);
insert into public.sections (class_id, name)
  values ((select id from public.classes where name = 'Test Class'), 'A');
select throws_ok(
  $$insert into public.sections (class_id, name)
    values ((select id from public.classes where name = 'Test Class'), 'A')$$,
  '23505', null, 'duplicate section names in one class are rejected'
);
select throws_ok(
  $$delete from public.classes where name = 'Test Class'$$,
  '23503', null, 'a class with sections cannot be deleted'
);

select * from finish();
rollback;
