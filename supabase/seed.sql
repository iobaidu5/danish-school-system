-- Local development data only. Never run against production (supabase db push does not seed).

-- ---------------------------------------------------------------------------
-- Dev login: owner@dss.local / dss-dev-2026
-- (also used automatically by the AUTH_BYPASS dev mode, see src/lib/auth-bypass.ts)
-- ---------------------------------------------------------------------------
do $$
declare
  v_id uuid := '11111111-1111-4111-8111-111111111111';
begin
  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, email_change, email_change_token_new, recovery_token
  ) values (
    '00000000-0000-0000-0000-000000000000', v_id, 'authenticated', 'authenticated',
    'owner@dss.local', extensions.crypt('dss-dev-2026', extensions.gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}', '{"full_name":"Muhammad Yousaf"}', now(), now(),
    '', '', '', ''
  ) on conflict (id) do nothing;

  insert into auth.identities (
    id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at
  ) values (
    gen_random_uuid(), v_id, v_id::text,
    jsonb_build_object('sub', v_id::text, 'email', 'owner@dss.local', 'email_verified', true),
    'email', now(), now(), now()
  ) on conflict do nothing;
end;
$$;

-- ---------------------------------------------------------------------------
-- Academic years (April to March)
-- ---------------------------------------------------------------------------
insert into public.academic_years (name, start_date, end_date, is_current) values
  ('2025-26', '2025-04-01', '2026-03-31', false),
  ('2026-27', '2026-04-01', '2027-03-31', true);

-- ---------------------------------------------------------------------------
-- Classes Nursery to 10 with sections (the school's real list is still to come, PLAN.md §8)
-- ---------------------------------------------------------------------------
insert into public.classes (name, sort_order) values
  ('Playgroup', 10),
  ('Nursery', 20),
  ('Prep', 30),
  ('Class 1', 40),
  ('Class 2', 50),
  ('Class 3', 60),
  ('Class 4', 70),
  ('Class 5', 80),
  ('Class 6', 90),
  ('Class 7', 100),
  ('Class 8', 110),
  ('Class 9', 120),
  ('Class 10', 130);

insert into public.sections (class_id, name)
select c.id, s.name
from public.classes c
cross join (values ('A'), ('B')) as s(name)
where c.sort_order <= 90 or s.name = 'A';

-- ---------------------------------------------------------------------------
-- Departments
-- ---------------------------------------------------------------------------
insert into public.departments (name) values
  ('Pre-Primary'),
  ('Primary'),
  ('Middle'),
  ('High'),
  ('Administration'),
  ('Support Staff');
