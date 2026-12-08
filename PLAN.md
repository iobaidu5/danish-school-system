# Danish School System KPK: Project Plan

Source of truth for scope, database design, schedule and build progress. Requirements come from
[School_Management_System_Development_Plan.pdf](School_Management_System_Development_Plan.pdf)
(client plan dated 15 Nov 2026), plus the change requests recorded in §1. Tick items off as they
are completed and update the status table at the end of each module.

## Status

| #   | Module                              | PDF part | Week | Status      |
| --- | ----------------------------------- | -------- | ---- | ----------- |
| M0  | Foundation, branding and hosting    | —        | 1    | In progress |
| M1  | Users, roles and permissions        | 12       | 1    | Not started |
| M2  | Student records                     | 1        | 1    | Not started |
| M3  | Parents / guardians                 | 2        | 1    | Not started |
| M4  | Staff records                       | 5        | 1    | Not started |
| M5  | Excel import + nightly backup       | 12       | 2    | Not started |
| M6  | Student attendance                  | 3        | 2    | Not started |
| M7  | Staff attendance and leave          | 6        | 2    | Not started |
| M8  | Student fees                        | 4        | 2    | Not started |
| M9  | Expenses                            | 9        | 2    | Not started |
| M10 | Staff salary                        | 7        | 3    | Not started |
| M11 | Transport                           | 8        | 3    | Not started |
| M12 | Income and financial summary        | 10       | 3    | Not started |
| M13 | Exams and DMC (change request CR-1) | —        | 3    | Not started |
| M14 | Dashboard, reports and handover     | 11       | 3    | Not started |

Status values: `Not started` → `In progress` → `Done`.

---

## 0. Schedule: 3 weeks, deployed and demoed every week

The signed PDF describes 4 weeks. The build is compressed into **3 weeks**, and the client gets a
**live deployment and a demo at the end of each week**. Target dates assume a start on Monday 7 Dec 2026. The 25 Dec Quaid-e-Azam Day holiday falls in Week 3.

| Week   | Dates       | Modules                                                                                    | Demo (live system)                                                                                                                                                          |
| ------ | ----------- | ------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Week 1 | 7 – 12 Dec  | M0 Foundation, M1 Users, M2 Students, M3 Guardians, M4 Staff                               | **Sat 12 Dec.** Branded login, user roles, admitting and searching students with photos, linking guardians and siblings, class contact list print, staff profiles           |
| Week 2 | 14 – 19 Dec | M5 Import + backup, M6 Student attendance, M7 Staff attendance/leave, M8 Fees, M9 Expenses | **Sat 19 Dec.** Client's real student and staff lists imported, daily attendance marking and reports, fee setup → invoices → payment → printed receipt, dues list, expenses |
| Week 3 | 21 – 26 Dec | M10 Salary, M11 Transport, M12 Finance, M13 Exams & DMC, M14 Dashboard + handover          | **Sat 26 Dec (handover).** Payroll run and payslips, transport with fees, income vs expenses with Excel/PDF export, marks entry and printed DMCs, dashboard, training       |

Why this order:

- **Week 1 builds the records** everything else hangs on (students, guardians, staff), plus users
  and permissions, so the demo runs on the real hosted system with real logins.
- **Week 2 starts by importing the client's Excel lists.** Every later demo then uses the school's
  own students and staff, and the nightly backup is switched on the day real data goes live. Fees
  and attendance are what the office uses daily, so they come next. Expenses is small and lets the
  accountant start recording right away.
- **Week 3 has everything that reads earlier data:**
  - salary needs staff attendance;
  - transport adds fares to the fee invoices;
  - finance totals fees, expenses and salaries;
  - DMC needs students and classes;
  - the dashboard summarises all of it.

  Training and handover close the week.

**Risk:** Week 3 is the heaviest week. If it slips, the dashboard charts and yearly comparisons
come before DMC bulk printing. A delay in client feedback or data moves the dates by the same
number of days, as in the PDF.

**Payments:** the PDF ties the second payment to the "end of Week 2" demo and the final payment to
handover. With 3 weeks, propose to the client: second payment after the Week 2 demo (19 Dec), final
payment at handover (26 Dec).

### Weekly release procedure (end of every week)

1. All of the week's modules meet their "Done when" line locally (lint, typecheck and build pass;
   `supabase test db` passes).
2. Commit and push to `main` on GitHub.
3. Apply the week's migrations to production: `supabase db push` (run only after confirming with
   the developer). Check the migration list matches.
4. Vercel deploys `main` to production automatically. Confirm the deployment is green.
5. Smoke test on production: log in as owner and as one limited role, then click through each new
   module, print one document and check the RLS denial for the limited role.
6. Demo to the client, then record feedback in §9 (Feedback log). Fixes are done first thing the
   following week.
7. Production never gets `seed.sql`. Demo data on production in Week 1 is entered by hand (or
   through the Week 2 import) and cleared before the real import if needed.

---

## 1. Scope

### The school

| Field    | Value                                                                      |
| -------- | -------------------------------------------------------------------------- |
| Name     | Danish School System KPK (short name **DSS**)                              |
| Motto    | Knowledge for Wisdom                                                       |
| Address  | Near Bypass Chowk, Fizagat, Mingora, Swat                                  |
| Phones   | 0344-1663626, 0345-6035775                                                 |
| Owner    | Muhammad Yousaf, 0345-9470009                                              |
| Logo     | `public/brand/logo.png` (transparent, made from `public/assets/logo.jpeg`) |
| Province | Khyber Pakhtunkhwa (KPK)                                                   |

These details are inserted into `school_settings` by the M0 migration, so they are present in
production and editable by the owner in Settings. They appear on every printed document: receipts,
payslips, DMCs and reports.

### Users

The system is used only by the school's management and office team. There are four roles:

| Role          | Typical use                                                        |
| ------------- | ------------------------------------------------------------------ |
| `owner`       | Everything, including users, permissions and settings              |
| `principal`   | Students, staff, attendance, exams/DMC, reports; read-only finance |
| `accountant`  | Fees, salary, expenses, income, reports                            |
| `admin_staff` | Student/staff records, attendance, fee collection, marks entry     |

Students, parents and teachers have **no logins** in this version. These defaults live in the
permission matrix (M1), which the owner can change. The first owner account is for Muhammad
Yousaf; his email address is still needed (§8).

### In scope (the 12 parts)

1. **Student records:** profile with photo, class and section, admission details, quick search,
   year-end promotion, record of students who left.
2. **Parent / guardian details:** father, mother or guardian contacts, emergency contact, sibling
   linking, printable contact list by class.
3. **Student attendance:** daily present / absent / late / leave, holiday calendar, monthly and
   yearly reports, low-attendance list.
4. **Student fees:** fee setup per class, payment entry with printed receipt, monthly or
   instalment payments, discounts, unpaid dues list, fee history per student, collection reports.
5. **Staff records:** teaching and non-teaching profiles, department and subjects, staff count,
   record of staff who left.
6. **Staff attendance and leave:** daily attendance, leave types with remaining balance, monthly
   summary used for salary.
7. **Staff salary:** salary and allowances, deductions for absences and advances, one-step monthly
   salary run, printable payslips, salary reports.
8. **Transport:** vehicles, drivers, routes and stops, student-to-bus assignment, transport fees
   linked to fees, vehicle expenses.
9. **Expenses:** every expense with date, amount and category; monthly and yearly totals by
   category.
10. **Income and financial summary:** all income (fees and other sources), monthly income report,
    income vs expenses and salaries, yearly comparison, export to Excel or PDF.
11. **Dashboard and reports:** total students, total staff, today's attendance, fees collected,
    dues pending, simple charts, print-ready reports with the school logo.
12. **Users and security:** separate login per user, control over who can see what, daily
    automatic backup, one-time import of current student and staff lists from Excel.

Also included: online setup, one training session, 2 weeks of support after handover.

### Change requests

| ID   | Change                                                                                                                                                       | Status            | Module |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------- | ------ |
| CR-1 | **Exams and DMC (Detailed Marks Certificate)**: marks entry per term and printable DMCs matching the school's current templates (`public/assets/DMC *.docx`) | Agreed, in Week 3 | M13    |

The PDF excludes "Exams, results and report cards". CR-1 brings in **only** marks entry, results
(total, %, grade, position) and the DMC print. Pricing for CR-1 is agreed separately with the
client.

### Not included (hard boundary: do not build)

- Logins or mobile apps for parents, students or teachers
- SMS, WhatsApp or email messages to parents
- Exam timetables / date sheets, seating plans, online result portals, and any report card beyond
  the DMC from CR-1
- Timetable, library, and inventory
- More than one branch or campus
- A second language for the system
- Fingerprint or card machine connection
- Student ID card printing
- Storing scanned documents and bill photos
- Automatic late-fee fines (fines can be added by hand)
- Approval step for large expenses, and a detailed log of user activity
- Build-your-own custom reports

Anything outside the 12 parts and the change requests above is a new change request and is priced
separately.

### Decisions

| Topic       | Decision                                                                                                                   |
| ----------- | -------------------------------------------------------------------------------------------------------------------------- |
| Locale      | Pakistan (KPK): PKR, English only, `Asia/Karachi`, dates `dd/MM/yyyy`, CNIC / B-Form                                       |
| Backend     | Supabase CLI migrations in `supabase/migrations/`; local Docker stack first, then `supabase db push` to the hosted project |
| Permissions | 4 fixed roles + per-module view/edit matrix in the DB, enforced by RLS, editable by the owner                              |
| Backups     | Nightly GitHub Action running `pg_dump` (no Supabase Pro needed), from Week 2                                              |
| Hosting     | Vercel (Next.js) + hosted Supabase, on accounts the developer creates for the school; live from Week 1                     |
| PDF export  | Print-optimised pages + browser "Save as PDF"                                                                              |
| Excel       | `exceljs` for both import (M5) and export (M12/M14)                                                                        |
| Theme       | Brand palette from the logo: royal indigo primary, laurel green accents (see §6)                                           |

---

## 2. Architecture

```
Browser ──► Next.js 16 on Vercel (App Router, Server Components, Server Actions)
                │   src/proxy.ts refreshes the Supabase session on every request
                ▼
           Supabase (hosted)
             ├─ Auth      email + password, invite-only (sign-ups disabled)
             ├─ Postgres  tables + RLS + SQL functions + reporting views
             └─ Storage   private "photos" bucket (student/staff photos, uploaded school logo)
GitHub ──► Vercel deploys on push to main · Actions run the nightly pg_dump backup
```

- **Reads:** Server Components query through `createClient()` from `src/lib/supabase/server.ts`
  (typed with `Database`). Lists take filters, search and paging from the URL (`nuqs`).
- **Writes:** Server Actions validate input with zod, call Supabase (tables or RPC), return
  `{ ok: true, data } | { ok: false, error }`, then `revalidatePath()`.
- **Business rules in the DB:** RLS on every table. Multi-row operations run as SQL functions so
  they are transactional: invoice generation, payroll run, promotion, results and positions,
  dashboard stats.
- **Permissions:** `has_permission(module, action)` in SQL powers RLS. The same matrix is loaded
  once per request (`getPermissions()`) to hide nav items and buttons in the UI.
- **Printing:** `src/app/print/...` routes render without the sidebar, with the school header
  (logo, name, address, phones) and `@media print` CSS. Used for receipts, payslips, contact lists,
  DMCs and reports.
- **Client state:** forms use react-hook-form. TanStack Query is only for interactive client-side
  lookups (for example the student picker on the payment screen).

### Folder layout

```
supabase/
  config.toml
  migrations/                 # one or more files per module, timestamped
  seed.sql                    # local demo data only (never pushed to production)
  tests/                      # pgTAP tests for RLS and SQL functions
src/
  app/
    (dashboard)/<module>/     # routes: page.tsx, new/, [id]/, [id]/edit/
    print/<doc>/[id]/         # print-only pages (no sidebar)
    login/, auth/confirm/
    icon.png, apple-icon.png  # favicon from the logo
  features/<module>/
    schema.ts                 # zod schemas + form types
    queries.ts                # server-only read functions
    actions.ts                # "use server" mutations
    components/               # module UI
  components/
    layout/                   # sidebar, header, PageHeader
    shared/                   # SchoolLogo, DataTable, form fields, photo upload, PrintLayout…
    ui/                       # shadcn (managed by CLI)
  config/navigation.ts        # siteConfig (name, motto, logo) + nav + module keys
  lib/
    supabase/{client,server,admin,proxy}.ts
    session.ts                # getUser / requireUser / getPermissions / requirePermission
    format.ts                 # money, dates, CNIC formatting (PKR, Asia/Karachi)
  types/database.types.ts     # generated by `supabase gen types`
public/
  brand/logo.png              # transparent logo used by the app and print headers
  assets/                     # original files from the client (logo, DMC templates)
```

---

## 3. Database design

Conventions for every table:

- `id uuid primary key default gen_random_uuid()`
- `created_at timestamptz default now()`, `updated_at timestamptz` (set by the `set_updated_at()`
  trigger), `created_by uuid references auth.users default auth.uid()`
- RLS enabled. Policies: `select` uses `has_permission('<module>','view')`; `insert`, `update` and
  `delete` use `has_permission('<module>','edit')`.
- Money: `numeric(12,2)`, always PKR. Dates: `date` for school days, `timestamptz` for events.
- Status enums instead of hard deletes for people (students and staff are never deleted once they
  have attendance or payments).
- "Today" in SQL: `public.today_pk()` returns `(now() at time zone 'Asia/Karachi')::date`.

Permission module keys: `dashboard`, `students`, `guardians`, `student_attendance`, `fees`,
`staff`, `staff_attendance`, `payroll`, `transport`, `expenses`, `finance`, `exams`, `reports`,
`users`, `settings`, `import`.

### M0 Foundation, branding and hosting

- `school_settings` (single row): name, motto, address, phones (text[]), email, owner_name,
  owner_phone, logo_path (null = use the bundled `public/brand/logo.png`),
  low_attendance_threshold (default 75%), fee_due_day (default 10), receipt_prefix (`DSS-`). The
  migration inserts the school's real details from §1.
- `academic_years`: name (`2026-27`), start_date, end_date, is_current (one current, enforced by a
  partial unique index)
- `classes`: name (`Nursery`, `Prep`, `1`…`10`), sort_order (drives promotion order), is_active
- `sections`: class_id, name (`A`, `B`), unique (class_id, name)
- `subjects`: name, code (English, Urdu, Maths, Islamiyat, Science, S.Studies, G.K, Physics,
  Chemistry, Biology, MQHK, Pak. Study…)
- `departments`: name
- Functions: `set_updated_at()`, `today_pk()`
- Storage: private bucket `photos`, with paths `students/<id>.jpg`, `staff/<id>.jpg`, `school/logo.png`

### M1 Users, roles and permissions

- enum `app_role`: `owner | principal | accountant | admin_staff`
- `profiles`: id → `auth.users` (pk), full_name, phone, role, is_active. A trigger on `auth.users`
  insert creates the row.
- `role_permissions`: role, module, can_view, can_edit; pk (role, module). Seeded with the defaults
  above. The owner row cannot be reduced, enforced by a check in the update function.
- Functions (security definer, stable, `search_path = ''`):
  - `current_app_role()` returns the role, or null if the user is inactive
  - `has_permission(module text, action text)` returns a boolean
- Inviting users needs the secret key, so it happens only in `src/lib/supabase/admin.ts` (server-only).

### M2 Student records

- enum `student_status`: `active | left | graduated`
- `students`: admission_no (unique), admission_date, first_name, last_name, father_name, gender,
  date_of_birth, b_form_no (`#####-#######-#`), religion, nationality, address, phone,
  photo_path, class_id, section_id, roll_no, previous_school, status, leaving_date,
  leaving_reason, notes
- `student_promotions`: student_id, from_year_id, to_year_id, from_class_id, to_class_id,
  from_section_id, to_section_id, result (`promoted | repeated | graduated`)
- `promote_students(p_from_year uuid, p_to_year uuid, p_items jsonb)`: transactional year-end
  promotion. The last class graduates.
- Indexes: `pg_trgm` on names + admission_no for quick search; (class_id, section_id, status)

### M3 Parents / guardians

- `guardians`: full_name, relation (`father | mother | guardian | other`), cnic, phone, alt_phone,
  email, occupation, address
- `student_guardians`: student_id, guardian_id, is_primary, is_emergency; pk (student_id,
  guardian_id)
- Siblings come from shared guardians (view `student_siblings`).
- View `class_contact_list`: class, section, roll, student, primary guardian, phones, emergency
  contact

### M4 Staff records

- enums `staff_type`: `teaching | non_teaching`; `staff_status`: `active | left`
- `staff`: employee_no (unique), first_name, last_name, father_or_husband_name, gender,
  date_of_birth, cnic, phone, email, address, photo_path, staff_type, department_id, designation,
  qualification, joining_date, status, leaving_date, leaving_reason, bank_name, bank_account_no
- `staff_subjects`: staff_id, subject_id

### M5 Excel import and nightly backup

- Import (students, with father/guardian columns, and staff):
  1. Download a template
  2. Upload `.xlsx`
  3. Parse in the browser with `exceljs`
  4. Validate each row with the same zod schemas as the forms
  5. Preview with per-row errors
  6. Server Action bulk insert in batches; classes and sections are resolved by name, guardians
     are de-duplicated by CNIC/phone
- `import_batches`: kind, file_name, row_count, imported_count, created_by. This records what was
  imported (not an activity log).
- Backup: `.github/workflows/backup.yml` runs nightly (02:00 PKT = 21:00 UTC) with `pg_dump` of
  `SUPABASE_DB_URL` (repo secret). The dump is encrypted with `age` (public key in the repo,
  private key kept by the developer and the owner) and uploaded as an artifact (90-day retention).
  Restore steps go in `README.md` and are tested once.

### M6 Student attendance

- `holidays`: title, start_date, end_date (applies to students and staff)
- enum `attendance_status`: `present | absent | late | leave`
- `student_attendance`: student_id, date, status, remarks; unique (student_id, date)
- Views and functions:
  - `student_attendance_monthly(p_month date)`: per-student counts and %, with holidays and
    Sundays excluded
  - `student_attendance_yearly(p_year uuid)`
  - `low_attendance_students(p_from date, p_to date)` returns students below the threshold
- Marking screen: class + section + date → grid, "all present" default, bulk upsert.

### M7 Staff attendance and leave

- enum `staff_attendance_status`: `present | absent | late | leave | half_day`
- `staff_attendance`: staff_id, date, status, remarks; unique (staff_id, date)
- `leave_types`: name (Casual, Sick, Annual…), yearly_quota, is_paid
- `staff_leaves`: staff_id, leave_type_id, from_date, to_date, days, reason. Saving a leave also
  marks those days as `leave` in attendance.
- View `leave_balances`: per staff, per type, for the current academic year (quota − used)
- `staff_monthly_attendance(p_month date)`: working days, present, absent, late, half days, paid
  leave, unpaid leave. M10 uses it.

### M8 Student fees

- enum `fee_frequency`: `monthly | annual | one_time`
- `fee_heads`: name (Tuition, Admission, Annual, Exam, Transport, Fine…), is_system (Transport
  and Fine are system heads)
- `fee_structures`: academic_year_id, class_id, fee_head_id, amount, frequency, applicable_months
  (int[] for annual / one-time charges); unique (year, class, head)
- `student_discounts`: student_id, fee_head_id, kind (`percent | fixed`), value, reason,
  valid_from, valid_to
- enum `invoice_status`: `unpaid | partial | paid | cancelled`
- `fee_invoices`: invoice_no, student_id, academic_year_id, billing_month (first of month),
  issue_date, due_date, total, discount_total, net_total, paid_total, status; unique (student_id,
  billing_month)
- `fee_invoice_items`: invoice_id, fee_head_id, description, amount, discount, net. Manual fines
  are added here.
- `fee_payments`: receipt_no (from a sequence, formatted with `receipt_prefix`), student_id,
  payment_date, amount, method (`cash | bank | cheque | online`), reference, received_by, notes
- `payment_allocations`: payment_id, invoice_id, amount. Instalments mean several payments
  against one invoice; one payment can also settle several invoices (oldest first).
- Functions:
  - `generate_fee_invoices(p_month date, p_class_id uuid default null)`: idempotent. Applies the
    structures and discounts. M11 replaces it with a version that also adds the transport fare.
  - `record_fee_payment(p_student uuid, p_amount numeric, ...)`: allocates the payment and
    updates invoice status. Returns the receipt.
- Views: `student_dues` (outstanding per student), `fee_collection_daily` / `fee_collection_monthly`
  (by class and method)

### M9 Expenses

- `expense_categories`: name, is_active (seeded with Utilities, Rent, Maintenance, Stationery,
  Fuel, Vehicle repair, Miscellaneous)
- `expenses`: expense_date, category_id, amount, payee, payment_method, reference, description.
  M11 adds `vehicle_id` (nullable).
- Views: `expenses_monthly_by_category`, `expenses_yearly_by_category`

### M10 Staff salary

- `salary_structures`: staff_id, basic_salary, effective_from (latest one applies)
- `salary_components`: name, kind (`allowance | deduction`), e.g. House rent, Conveyance, EOBI
- `staff_salary_components`: staff_id, component_id, amount (recurring each month)
- `staff_advances`: staff_id, date, amount, monthly_recovery, recovered_total, status
  (`open | closed`)
- enum `payroll_status`: `draft | finalized | paid`
- `payroll_runs`: month (unique), status, totals, finalized_at, finalized_by
- `payslips`: payroll_run_id, staff_id, working_days, present_days, unpaid_absent_days, basic,
  allowances_total, absence_deduction, advance_deduction, other_deductions, net_salary,
  paid_on, payment_method
- `payslip_items`: payslip_id, kind, name, amount
- `run_payroll(p_month date)`: creates or refreshes a draft run for all active staff. Absence
  deduction = basic ÷ working days × (absent + unpaid leave + ½ half days). Advance recovery is
  capped at the balance.
- `finalize_payroll(p_run uuid)`: locks the run and updates the advance balances.
- Views: `salary_report_monthly`, `salary_report_by_department`

### M11 Transport

- `vehicles`: registration_no, type (bus, van), capacity, is_active
- `drivers`: full_name, cnic, phone, license_no, staff_id (optional link to staff), vehicle_id
- `routes`: name, vehicle_id, driver_id, is_active
- `route_stops`: route_id, name, sort_order, monthly_fare
- `student_transport`: student_id, route_id, stop_id, start_date, end_date. Only one active
  assignment per student.
- Fee link: a new migration replaces `generate_fee_invoices` so it adds a Transport line using
  the stop's `monthly_fare` for students with an active assignment that month.
- Vehicle expenses: adds `expenses.vehicle_id`, and the vehicle page lists its expenses.

### M12 Income and financial summary

- `income_categories`: name (Admission forms, Canteen rent, Donations, Uniform sales…)
- `other_income`: income_date, category_id, amount, source, payment_method, description
- Views:
  - `v_monthly_income`: fee payments + other income by month and source
  - `v_monthly_expenses`: expenses by month and category
  - `v_monthly_salaries`: net salary paid by month (finalized runs)
  - `v_financial_summary`: month, income, expenses, salaries, net
- `financial_year_comparison(p_year_a uuid, p_year_b uuid)`
- Export: Excel via `exceljs` (server route returns `.xlsx`); PDF via the print page.

### M13 Exams and DMC (CR-1)

Modelled on the school's three DMC templates:

| Template    | Classes (confirm with client) | Subjects and max marks                                                                                                       | Total |
| ----------- | ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ----- |
| `DMC Lower` | junior classes                | English, Urdu, Maths: written 80 + oral 20. Islamiyat, G.K: oral 50                                                          | 400   |
| `DMC high`  | middle classes                | English, Urdu, Maths, Islamiyat, Science, S.Studies: written 80 + oral 20                                                    | 600   |
| `DMC VIII`  | Grade VIII                    | English, Urdu, Maths: written 75. Physics, Chemistry, Biology: written 65 + oral 10. Islamiyat, MQHK, Pak. Study: written 50 | 600   |

- `mark_schemes`: name (Lower, High, VIII)
- `mark_scheme_subjects`: scheme_id, subject_id, sort_order, written_max, oral_max (nullable).
  Total = written + oral.
- `class_mark_schemes`: academic_year_id, class_id, scheme_id. Each class uses one scheme per year.
- `exam_terms`: academic_year_id, name (First Term, Mid Term, Final Term), exam_year label
  (`2025`), result_date, is_locked
- `exam_marks`: term_id, student_id, subject_id, written, oral, is_absent;
  unique (term_id, student_id, subject_id). A trigger rejects marks above the scheme maximum.
- `exam_student_remarks`: term_id, student_id, conduct, remarks
- `grade_scale`: min_percent, grade, remark (A+ ≥ 90, A ≥ 80, B ≥ 70, C ≥ 60, D ≥ 50, E ≥ 40,
  F < 40; editable in Settings, confirm with client)
- `exam_results(p_term uuid, p_class uuid, p_section uuid default null)`: per student, returns
  obtained/max per subject, total, percentage, grade, and **position** in the class
  (`dense_rank` by total; absent students are excluded from positions).
- DMC print (A4 portrait, one student per page) mirrors the templates:
  - header with logo, "Near Bypass Chowk, Fizagat, Mingora.", "Detailed Marks Certificate" and
    "<Term> Exam <Year>";
  - Name / Grade / F/Name;
  - subject table with max (written, oral, total), obtained (written, oral, total) and remarks;
  - Percentage, Grade, Position, Remarks, Conduct;
  - signature lines for Class teacher, Parents, and Principal's Seal & Sign.

### M14 Dashboard, reports and handover

- `dashboard_stats()` RPC: active students, active staff, today's student attendance %, today's
  staff attendance %, fees collected this month, total dues pending, strength by class
- `dashboard_charts(p_months int default 12)`: monthly collection vs expenses, attendance trend
- Reports hub, each print-ready with the school logo: class strength, student list, left
  students, attendance (monthly/yearly), low attendance, dues list, collection, payroll,
  expenses, income vs expenses, staff list, class result sheet.
- Handover: training checklist, all user accounts created, README (setup, deploy,
  backup/restore), 2-week support window starts.

---

## 4. Navigation (final)

| Group      | Items                                              |
| ---------- | -------------------------------------------------- |
| Overview   | Dashboard                                          |
| Students   | Students, Guardians, Attendance, Fees, Exams & DMC |
| Staff      | Staff, Staff Attendance & Leave, Payroll           |
| Operations | Transport                                          |
| Finance    | Expenses, Income & Finance, Reports                |
| Admin      | Users & Permissions, Data Import, Settings         |

Settings sub-pages: school profile and logo, academic years, classes and sections, subjects,
departments, fee heads, leave types, salary components, expense and income categories, holidays,
mark schemes and grade scale.

Items are hidden when the user lacks `can_view` for that module. The scaffold placeholders for
Teachers, Classes, Subjects, Timetable, Exams and Announcements are removed in M0. "Exams & DMC"
returns in M13 as its own module.

---

## 5. Module checklists

Each module follows the workflow in [CLAUDE.md](CLAUDE.md#module-workflow-definition-of-done).

### Week 1

#### M0 Foundation, branding and hosting

- [x] Brand theme from the logo: indigo/green/sky tokens in `globals.css` (light + dark),
      success/warning/info tokens, indigo sidebar with a green active marker
- [x] Transparent logo `public/brand/logo.png`, favicon `src/app/icon.png`, `apple-icon.png`;
      `SchoolLogo` component; branded sidebar header and login page
- [x] `supabase init` (sign-ups off, invite-only auth). No local Docker stack: development runs
      against the hosted project (decision 8 Dec 2026, see CLAUDE.md)
- [x] Migration `20261207215917_foundation.sql`: `pg_trgm`, `set_updated_at()`, `today_pk()`,
      placeholder `has_permission()` (M1 fills it in), `school_settings` (with the school's real
      details), academic years + `set_current_academic_year()`, classes, sections, subjects (from
      the DMC templates), departments, `photos` bucket + policies
- [x] Migration pushed to the hosted project `kvfavolvnxrdkeoeiyqe` (8 Dec 2026)
- [x] `seed.sql` (never pushed): years 2025-26/2026-27, Playgroup–Class 10 with sections,
      departments. The same starter rows (without the dev login) were loaded into the hosted
      project on 8 Dec 2026 for the demo; the client edits them in Settings.
- [x] pgTAP tests `supabase/tests/00_foundation.test.sql` (RLS, single profile row, current year)
- [x] pgTAP tests pass, 17/17 (8 Dec 2026). `supabase test db --linked` needs Docker, so they were
      run through the Management API inside a block that always rolls back
- [x] `src/types/database.types.ts` and clients typed with `Database`
- [x] Regenerate types from the linked project
- [x] `src/lib/format.ts`: `formatPKR`, `formatDate`, `formatDateLong`, `formatDateFull`,
      `formatMonth`, `formatDateTime`, `todayPK`, `formatCNIC`, `maskCNIC`, `initials`
- [x] Shared components: `DataTable` (TanStack v9 + URL paging/search), form field wrappers
      (text, textarea, select, date, money, CNIC, switch), `PhotoUpload`, `ConfirmDialog`,
      `PrintLayout` (logo, name, address, phones) + `/print/classes`
- [x] CMS design pass: Inter + Plus Jakarta Sans, 36 px controls, semibold buttons,
      success/destructive variants, status badges, table headers, page headers with icons,
      header with date and current session, dashboard banner, stats and setup checklist
- [x] Navigation restructured (§4), out-of-scope placeholder routes removed, unbuilt modules show
      their week and demo day
- [x] Settings: school profile + logo, academic years, classes & sections, subjects, departments
- [x] Settings checked in the browser against the hosted project (pages load with live data and no
      dev errors)
- [x] Hosted Supabase project (developer's personal account, not the GYPF org): linked, sign-ups
      off, password min 8, site URL + localhost redirect URLs
- [ ] Hosting: private GitHub repo, Vercel project linked to the repo with env vars, production
      URL added to Supabase site URL / redirect URLs, email templates → `/auth/confirm`; first
      production deploy
- **Done when:** a signed-in user can manage classes and sections and the school profile, and the
  branded app is live on Vercel against the hosted Supabase project.

#### M1 Users, roles and permissions

- [ ] Migration: `app_role`, `profiles` + trigger, `role_permissions` + seed, `current_app_role()`,
      `has_permission()`; retrofit M0 tables' RLS to use `has_permission`
- [ ] `src/lib/supabase/admin.ts` (secret key, server-only); `SUPABASE_SECRET_KEY` in `.env.example`
- [ ] `session.ts`: role from `profiles`; `getPermissions()`, `requirePermission(module, action)`
- [ ] Users page: list, invite (email + name + role), change role, deactivate, reset password
- [ ] Permission matrix editor (owner only)
- [ ] Sidebar + action buttons respect permissions; direct URL access is blocked
- [ ] pgTAP tests: each role's view/edit access on a sample table
- [ ] Production: owner account for Muhammad Yousaf
- **Done when:** four test users with different roles see only their modules, and RLS blocks
  direct API access.

#### M2 Student records

- [ ] Migration: students, promotions, `promote_students()`, search indexes
- [ ] List: search (name / admission no / B-Form), filter by class, section, status; paging
- [ ] Add / edit form with photo upload; auto-suggest the next admission no
- [ ] Profile page with tabs (details, guardians, attendance, fees, transport, results). Later
      modules fill the tabs.
- [ ] Mark as left (date + reason); "Left students" view; re-admit
- [ ] Year-end promotion wizard: pick year → review class by class → promote / repeat / graduate
- **Done when:** students can be admitted, searched, edited, marked left and promoted.

#### M3 Parents / guardians

- [ ] Migration: guardians, student_guardians, `student_siblings`, `class_contact_list`
- [ ] Add or link guardians from the student form (search existing by CNIC/phone to link siblings)
- [ ] Guardians page: list/search, guardian detail with linked children
- [ ] Emergency contact flag; siblings shown on the student profile
- [ ] Printable contact list by class/section
- **Done when:** siblings are linked through one guardian and the class contact list prints
  cleanly.

#### M4 Staff records

- [ ] Migration: staff enums, staff, staff_subjects
- [ ] List with filters (type, department, status), staff count summary by type/department
- [ ] Add / edit with photo, department, designation, subjects
- [ ] Mark as left; "Left staff" view
- **Done when:** staff can be managed and the counts are correct.

#### Week 1 release

- [ ] Release procedure (§0) done; Demo 1 held; feedback logged in §9

### Week 2

#### M5 Excel import and nightly backup

- [ ] Migration: `import_batches`
- [ ] Downloadable `.xlsx` templates (students + guardians, staff)
- [ ] Import wizard: upload → validate → preview with row errors → import in batches
- [ ] Client's real student and staff lists imported on production
- [ ] `.github/workflows/backup.yml`: nightly encrypted `pg_dump` artifact; restore tested
      locally; README section
- **Done when:** the client's lists are live on production and last night's backup restores.

#### M6 Student attendance

- [ ] Migration: holidays, attendance enum, student_attendance, report functions
- [ ] Holiday calendar (Settings + calendar view)
- [ ] Daily marking: class/section/date grid with "mark all present" and bulk save; warns on
      holidays and Sundays; editable for past dates
- [ ] Monthly register (students × days) and yearly summary, both printable
- [ ] Low-attendance list for a date range (threshold from settings)
- **Done when:** a class can be marked in under a minute and the reports match the raw data.

#### M7 Staff attendance and leave

- [ ] Migration: staff_attendance, leave_types, staff_leaves, `leave_balances`,
      `staff_monthly_attendance()`
- [ ] Daily staff marking grid
- [ ] Leave entry with balance check; leave types in Settings
- [ ] Monthly staff summary (the payroll input), printable
- **Done when:** the monthly summary shows correct paid and unpaid days, including leaves.

#### M8 Student fees

- [ ] Migration: fee heads, structures, discounts, invoices, items, payments, allocations,
      functions, views
- [ ] Fee setup per class (matrix of heads × classes for the current year)
- [ ] Student discounts (from the student profile)
- [ ] Generate monthly invoices (all or one class); add manual fine/charge lines; cancel invoice
- [ ] Payment entry: pick student → outstanding invoices → amount (full or partial) → save →
      print receipt
- [ ] Printable receipt (and optional fee voucher/challan) with the school logo
- [ ] Unpaid dues list (filter by class, months overdue), printable
- [ ] Student fee history tab (invoices, payments, balance)
- [ ] Collection reports: daily, monthly, by class, by method
- **Done when:** invoice → partial payment → second payment → paid works, receipts print, and dues
  reconcile.

#### M9 Expenses

- [ ] Migration: categories, expenses, views
- [ ] Expense entry/list with filters (date range, category)
- [ ] Monthly and yearly totals by category (table + chart), printable
- **Done when:** totals match entries for any month or year.

#### Week 2 release

- [ ] Release procedure (§0) done; Demo 2 held; feedback logged in §9

### Week 3

#### M10 Staff salary

- [ ] Migration: structures, components, staff components, advances, payroll tables, functions
- [ ] Salary setup per staff (basic + allowances/deductions); components in Settings
- [ ] Advances: record and track recovery
- [ ] Monthly payroll: run → review/adjust draft → finalize → mark paid
- [ ] Printable payslips (single and bulk)
- [ ] Salary reports: monthly sheet, by department, per-staff yearly history
- **Done when:** a payroll run matches hand-calculated deductions for absences and advances.

#### M11 Transport

- [ ] Migration: vehicles, drivers, routes, stops, student_transport; `expenses.vehicle_id`;
      replace `generate_fee_invoices` with the transport-aware version
- [ ] Vehicles, drivers, routes + stops CRUD
- [ ] Assign students to a route/stop (from the route page and the student profile)
- [ ] Route-wise student list (printable)
- [ ] Vehicle page shows its expenses
- **Done when:** assigned students get the transport fare on their next invoice.

#### M12 Income and financial summary

- [ ] Migration: income categories, other_income, summary views, comparison function
- [ ] Other income entry/list
- [ ] Monthly income report (fees + other)
- [ ] Income vs expenses vs salaries (monthly, with net) and yearly comparison
- [ ] Export to Excel (`exceljs`) and PDF (print page)
- **Done when:** the summary reconciles with the fees, expenses and payroll modules.

#### M13 Exams and DMC (CR-1)

- [ ] Migration: mark schemes + subjects (seeded with the three templates), class_mark_schemes,
      exam_terms, exam_marks (+ max-marks trigger), exam_student_remarks, grade_scale,
      `exam_results()`; `exams` permission key
- [ ] Settings: mark schemes (subjects, written/oral max), class → scheme mapping, grade scale
- [ ] Exam terms per academic year; lock a term when results are final
- [ ] Marks entry grid: term + class + section → students × subjects (written/oral), absent flag,
      keyboard-friendly, bulk save
- [ ] Results view: totals, %, grade, position; conduct and remarks per student
- [ ] DMC print matching the templates (single student, and bulk for a class/section)
- [ ] Class result sheet (tabulation) print; results tab on the student profile
- **Done when:** printed DMCs for one class of each template match the client's DMC layouts,
  with correct totals, percentages, grades and positions.

#### M14 Dashboard, reports and handover

- [ ] Migration: `dashboard_stats()`, `dashboard_charts()`
- [ ] Dashboard: stat cards, collection vs expense chart, attendance trend, class strength
- [ ] Reports hub page linking every print-ready report with the school logo
- [ ] All client users invited; custom domain (if provided)
- [ ] README updated (setup, deploy, backup/restore); training session held
- **Done when:** the dashboard numbers match the module reports, and the client is using the live
  system with their own data.

#### Week 3 release and handover

- [ ] Release procedure (§0) done; final demo + training; 2-week support window starts

---

## 6. Brand and UI conventions

| Token               | Light                           | Use                                                          |
| ------------------- | ------------------------------- | ------------------------------------------------------------ |
| `primary`           | indigo `oklch(0.33 0.145 284)`  | buttons, links, focus; matches the logo's ring and lettering |
| `sidebar`           | deep indigo                     | navigation background                                        |
| `sidebar-primary`   | laurel green                    | active nav marker, avatar                                    |
| `sidebar-highlight` | ribbon lime                     | accent text on indigo (motto)                                |
| `success`           | green                           | present, paid                                                |
| `warning`           | torch yellow                    | late, partial                                                |
| `destructive`       | torch red                       | absent, unpaid, delete                                       |
| `info`              | book sky blue                   | leave, notes                                                 |
| `chart-1…5`         | indigo, green, sky, lime, flame | charts in this order                                         |

- Neutrals carry a faint indigo tint. Dark mode uses the same hues (see `globals.css`).
- Always use the tokens (`bg-primary`, `text-success`…); never hard-code hex values in components.
- Print documents use the logo in colour on white, with an indigo heading rule.

## 7. Pakistan-specific conventions

- Currency: `new Intl.NumberFormat("en-PK", { style: "currency", currency: "PKR",
maximumFractionDigits: 0 })`, which displays as `Rs 12,500`.
- Dates are displayed as `dd/MM/yyyy`, with months as `MMM yyyy`. "Today" is always computed in
  `Asia/Karachi` (`todayPK()` in TS, `today_pk()` in SQL). Never use the server's UTC date.
- CNIC / B-Form numbers: stored with dashes, validated with `^\d{5}-\d{7}-\d$`.
- Phone: `03XX-XXXXXXX` (validated loosely; stored as entered).
- Academic year: configurable, default April → March. The weekly off day is Sunday.

## 8. Inputs needed from the client

- [x] School name, logo, address, phones, owner details
- [x] Current DMC templates (`public/assets/DMC *.docx`)
- [ ] Owner's email address (for the first login)
- [ ] Class and section list, and which DMC template each class uses
- [ ] Fee amounts per class (and any annual/one-time charges)
- [ ] Current student and staff lists in Excel (needed by Mon 14 Dec for the Week 2 import)
- [ ] Names, emails and roles of the other people who will log in
- [ ] Grade scale used on the DMC (percent → grade)
- [ ] One contact person for feedback (1–2 day turnaround)

## 9. Feedback log

| Date | Demo | Feedback | Action | Status |
| ---- | ---- | -------- | ------ | ------ |
