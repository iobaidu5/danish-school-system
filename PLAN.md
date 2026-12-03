# Danish School System: Project Plan

Source of truth for scope, database design and build progress. Requirements come from
[School_Management_System_Development_Plan.pdf](School_Management_System_Development_Plan.pdf)
(client plan dated 15 Nov 2026). Tick items off as they are completed; update the status table at
the end of each module.

## Status

| #   | Module                                      | PDF part | Week | Status      |
| --- | ------------------------------------------- | -------- | ---- | ----------- |
| M0  | Foundation (Supabase, base schema, shell)   | —        | 1    | Not started |
| M1  | Users, roles and permissions                | 12       | 1    | Not started |
| M2  | Student records                             | 1        | 1    | Not started |
| M3  | Parents / guardians                         | 2        | 1    | Not started |
| M4  | Staff records                               | 5        | 1    | Not started |
| M5  | Student attendance                          | 3        | 2    | Not started |
| M6  | Staff attendance and leave                  | 6        | 2    | Not started |
| M7  | Student fees                                | 4        | 2    | Not started |
| M8  | Staff salary                                | 7        | 3    | Not started |
| M9  | Transport                                   | 8        | 3    | Not started |
| M10 | Expenses                                    | 9        | 3    | Not started |
| M11 | Income and financial summary                | 10       | 3    | Not started |
| M12 | Dashboard and reports                       | 11       | 4    | Not started |
| M13 | Excel import, backups, deployment, handover | 12       | 4    | Not started |

Status values: `Not started` → `In progress` → `Done`.

---

## 1. Scope

### Users

The system is used only by the school's management and office team. There are four roles:

| Role          | Typical use                                                    |
| ------------- | -------------------------------------------------------------- |
| `owner`       | Everything, including users, permissions and settings          |
| `principal`   | Students, staff, attendance, reports; read-only finance        |
| `accountant`  | Fees, salary, expenses, income, reports                        |
| `admin_staff` | Student/staff records, attendance, fee collection (data entry) |

Students, parents and teachers have **no logins** in this version. These defaults live in the
permission matrix (M1), which the owner can change.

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

### Not included (hard boundary: do not build)

- Logins or mobile apps for parents, students or teachers
- SMS, WhatsApp or email messages to parents
- Exams, results and report cards
- Timetable, library, and inventory
- More than one branch or campus
- A second language for the system
- Fingerprint or card machine connection
- Student ID card printing
- Storing scanned documents and bill photos
- Automatic late-fee fines (fines can be added by hand)
- Approval step for large expenses, and a detailed log of user activity
- Build-your-own custom reports

Anything outside the 12 parts is a change request and is priced separately.

### Decisions

| Topic       | Decision                                                                                                                   |
| ----------- | -------------------------------------------------------------------------------------------------------------------------- |
| Locale      | Pakistan: PKR, English only, `Asia/Karachi`, dates `dd/MM/yyyy`, CNIC / B-Form                                             |
| Backend     | Supabase CLI migrations in `supabase/migrations/`; local Docker stack first, then `supabase db push` to the hosted project |
| Permissions | 4 fixed roles + per-module view/edit matrix in the DB, enforced by RLS, editable by the owner                              |
| Backups     | Nightly GitHub Action running `pg_dump` (no Supabase Pro needed)                                                           |
| PDF export  | Print-optimised pages + browser "Save as PDF"                                                                              |
| Excel       | `exceljs` for both export (M11/M12) and import (M13)                                                                       |
| Hosting     | Vercel (Next.js) + hosted Supabase project; hosting is paid by the school                                                  |

---

## 2. Architecture

```
Browser ──► Next.js 16 (App Router, Server Components, Server Actions)
                │   src/proxy.ts refreshes the Supabase session on every request
                ▼
           Supabase
             ├─ Auth      email + password, invite-only (sign-ups disabled)
             ├─ Postgres  tables + RLS + SQL functions + reporting views
             └─ Storage   private "photos" bucket (student/staff photos, school logo)
```

- **Reads:** Server Components query through `createClient()` from `src/lib/supabase/server.ts`
  (typed with `Database`). Lists take filters, search and paging from the URL (`nuqs`).
- **Writes:** Server Actions validate input with zod, call Supabase (tables or RPC), return
  `{ ok: true, data } | { ok: false, error }`, then `revalidatePath()`.
- **Business rules in the DB:** RLS on every table. Multi-row operations run as SQL functions so
  they are transactional: invoice generation, payroll run, promotion, dashboard stats.
- **Permissions:** `has_permission(module, action)` in SQL powers RLS. The same matrix is loaded
  once per request (`getPermissions()`) to hide nav items and buttons in the UI.
- **Printing:** `src/app/print/...` routes render without the sidebar, with the school header and
  `@media print` CSS. Used for receipts, payslips, contact lists and reports.
- **Client state:** forms use react-hook-form. TanStack Query is only for interactive client-side
  lookups (for example the student picker on the payment screen).

### Folder layout

```
supabase/
  config.toml
  migrations/                 # one or more files per module, timestamped
  seed.sql                    # local demo data (classes, sections, sample students/staff)
  tests/                      # pgTAP tests for RLS and SQL functions
src/
  app/
    (dashboard)/<module>/     # routes: page.tsx, new/, [id]/, [id]/edit/
    print/<doc>/[id]/         # print-only pages (no sidebar)
    login/, auth/confirm/
  features/<module>/
    schema.ts                 # zod schemas + form types
    queries.ts                # server-only read functions
    actions.ts                # "use server" mutations
    components/               # module UI
  components/
    layout/                   # sidebar, header, PageHeader
    shared/                   # DataTable, form fields, photo upload, print header, etc.
    ui/                       # shadcn (managed by CLI)
  config/navigation.ts        # nav + module keys
  lib/
    supabase/{client,server,admin,proxy}.ts
    session.ts                # getUser / requireUser / getPermissions / requirePermission
    format.ts                 # money, dates, CNIC formatting (PKR, Asia/Karachi)
  types/database.types.ts     # generated by `supabase gen types`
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
`staff`, `staff_attendance`, `payroll`, `transport`, `expenses`, `finance`, `reports`, `users`,
`settings`, `import`.

### M0 Foundation

- `school_settings` (single row): name, address, phone, email, logo_path, low_attendance_threshold
  (default 75%), fee_due_day (default 10), receipt_prefix
- `academic_years`: name (`2026-27`), start_date, end_date, is_current (one current, enforced by a
  partial unique index)
- `classes`: name (`Nursery`, `Prep`, `1`…`10`), sort_order (drives promotion order), is_active
- `sections`: class_id, name (`A`, `B`), unique (class_id, name)
- `subjects`: name, code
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

### M5 Student attendance

- `holidays`: title, start_date, end_date (applies to students and staff)
- enum `attendance_status`: `present | absent | late | leave`
- `student_attendance`: student_id, date, status, remarks; unique (student_id, date)
- Views and functions:
  - `student_attendance_monthly(p_month date)`: per-student counts and %, with holidays and
    Sundays excluded
  - `student_attendance_yearly(p_year uuid)`
  - `low_attendance_students(p_from date, p_to date)` returns students below the threshold
- Marking screen: class + section + date → grid, "all present" default, bulk upsert.

### M6 Staff attendance and leave

- enum `staff_attendance_status`: `present | absent | late | leave | half_day`
- `staff_attendance`: staff_id, date, status, remarks; unique (staff_id, date)
- `leave_types`: name (Casual, Sick, Annual…), yearly_quota, is_paid
- `staff_leaves`: staff_id, leave_type_id, from_date, to_date, days, reason. Saving a leave also
  marks those days as `leave` in attendance.
- View `leave_balances`: per staff, per type, for the current academic year (quota − used)
- `staff_monthly_attendance(p_month date)`: working days, present, absent, late, half days, paid
  leave, unpaid leave. M8 uses it.

### M7 Student fees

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
    structures, discounts and transport fare (M9).
  - `record_fee_payment(p_student uuid, p_amount numeric, ...)`: allocates the payment and
    updates invoice status. Returns the receipt.
- Views: `student_dues` (outstanding per student), `fee_collection_daily` / `fee_collection_monthly`
  (by class and method)

### M8 Staff salary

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

### M9 Transport

- `vehicles`: registration_no, type (bus, van), capacity, is_active
- `drivers`: full_name, cnic, phone, license_no, staff_id (optional link to staff), vehicle_id
- `routes`: name, vehicle_id, driver_id, is_active
- `route_stops`: route_id, name, sort_order, monthly_fare
- `student_transport`: student_id, route_id, stop_id, start_date, end_date. Only one active
  assignment per student.
- Fee link: `generate_fee_invoices` adds a Transport line using the stop's `monthly_fare` for
  students with an active assignment that month.
- Vehicle expenses go in `expenses.vehicle_id` (M10), shown on the vehicle page.

### M10 Expenses

- `expense_categories`: name, is_active (seeded with Utilities, Rent, Maintenance, Stationery,
  Fuel, Vehicle repair, Miscellaneous)
- `expenses`: expense_date, category_id, amount, payee, payment_method, reference, vehicle_id
  (nullable), description
- Views: `expenses_monthly_by_category`, `expenses_yearly_by_category`

### M11 Income and financial summary

- `income_categories`: name (Admission forms, Canteen rent, Donations, Uniform sales…)
- `other_income`: income_date, category_id, amount, source, payment_method, description
- Views:
  - `v_monthly_income`: fee payments + other income by month and source
  - `v_monthly_expenses`: expenses by month and category
  - `v_monthly_salaries`: net salary paid by month (finalized runs)
  - `v_financial_summary`: month, income, expenses, salaries, net
- `financial_year_comparison(p_year_a uuid, p_year_b uuid)`
- Export: Excel via `exceljs` (server route returns `.xlsx`); PDF via the print page.

### M12 Dashboard and reports

- `dashboard_stats()` RPC: active students, active staff, today's student attendance %, today's
  staff attendance %, fees collected this month, total dues pending, strength by class
- `dashboard_charts(p_months int default 12)`: monthly collection vs expenses, attendance trend
- Reports hub, each print-ready with the school logo: class strength, student list, left
  students, attendance (monthly/yearly), low attendance, dues list, collection, payroll,
  expenses, income vs expenses, staff list.

### M13 Import, backup and deployment

- Excel import (students, staff, and optionally guardians):
  1. Download a template
  2. Upload
  3. Parse in the browser with `exceljs`
  4. Validate rows with the same zod schemas as the forms
  5. Preview with per-row errors
  6. Server Action bulk insert in batches, with classes and sections resolved by name
- Backup: `.github/workflows/backup.yml` runs nightly (cron, Asia/Karachi night) with
  `pg_dump` of `SUPABASE_DB_URL` (repo secret), encrypted with `age` and uploaded as an artifact
  (90-day retention). Restore steps are documented in `README.md`.
- Deployment:
  1. Create the hosted Supabase project and run `supabase link` + `supabase db push`
  2. Create the storage bucket and turn off sign-ups
  3. Set the email templates to `/auth/confirm`
  4. Create the Vercel project and set its env vars
  5. Create the owner account
- Handover: training checklist, user accounts created, client data imported, 2-week support window.

---

## 4. Navigation (final)

| Group      | Items                                      |
| ---------- | ------------------------------------------ |
| Overview   | Dashboard                                  |
| Students   | Students, Guardians, Attendance, Fees      |
| Staff      | Staff, Staff Attendance & Leave, Payroll   |
| Operations | Transport                                  |
| Finance    | Expenses, Income & Finance, Reports        |
| Admin      | Users & Permissions, Data Import, Settings |

Settings sub-pages: school profile and logo, academic years, classes and sections, subjects,
departments, fee heads, leave types, salary components, expense and income categories, holidays.

Items are hidden when the user lacks `can_view` for that module. The scaffold placeholders for
Teachers, Classes, Subjects, Timetable, Exams and Announcements are removed in M0.

---

## 5. Module checklists

Each module follows the workflow in [CLAUDE.md](CLAUDE.md#module-workflow-definition-of-done).

### M0 Foundation

- [ ] `supabase init`; `supabase start` works locally; `supabase/.gitignore` committed
- [ ] Migration: extensions (`pg_trgm`), `set_updated_at()`, `today_pk()`, settings, academic
      years, classes, sections, subjects, departments, `photos` bucket + policies
- [ ] `seed.sql` with demo school, current year, classes Nursery–10 with sections
- [ ] Generate `src/types/database.types.ts`; type the browser/server clients with `Database`
- [ ] `src/lib/format.ts`: `formatPKR`, `formatDate`, `todayPK`, `formatCNIC`
- [ ] Shared components: `DataTable` (TanStack v9 + URL paging/search), form field wrappers
      (text, select, date, money, CNIC), `PhotoUpload`, `ConfirmDialog`, `PrintLayout`
- [ ] Navigation restructured (section 4), out-of-scope placeholder routes removed
- [ ] Settings: school profile + logo, academic years, classes & sections, subjects, departments
- **Done when:** a signed-in user can manage classes and sections and the school profile on local
  Supabase, and lint, typecheck and build pass.

### M1 Users, roles and permissions

- [ ] Migration: `app_role`, `profiles` + trigger, `role_permissions` + seed, `current_app_role()`,
      `has_permission()`; retrofit M0 tables' RLS to use `has_permission`
- [ ] `src/lib/supabase/admin.ts` (secret key, server-only); `SUPABASE_SECRET_KEY` in `.env.example`
- [ ] `session.ts`: role from `profiles`; `getPermissions()`, `requirePermission(module, action)`
- [ ] Users page: list, invite (email + name + role), change role, deactivate, reset password
- [ ] Permission matrix editor (owner only)
- [ ] Sidebar + action buttons respect permissions; direct URL access is blocked
- [ ] pgTAP tests: each role's view/edit access on a sample table
- **Done when:** four test users with different roles see only their modules, and RLS blocks
  direct API access.

### M2 Student records

- [ ] Migration: students, promotions, `promote_students()`, search indexes
- [ ] List: search (name / admission no / B-Form), filter by class, section, status; paging
- [ ] Add / edit form with photo upload; auto-suggest the next admission no
- [ ] Profile page with tabs (details, guardians, attendance, fees, transport). Later modules fill
      the tabs.
- [ ] Mark as left (date + reason); "Left students" view; re-admit
- [ ] Year-end promotion wizard: pick year → review class by class → promote / repeat / graduate
- **Done when:** students can be admitted, searched, edited, marked left and promoted.

### M3 Parents / guardians

- [ ] Migration: guardians, student_guardians, `student_siblings`, `class_contact_list`
- [ ] Add or link guardians from the student form (search existing by CNIC/phone to link siblings)
- [ ] Guardians page: list/search, guardian detail with linked children
- [ ] Emergency contact flag; siblings shown on the student profile
- [ ] Printable contact list by class/section
- **Done when:** siblings are linked through one guardian and the class contact list prints
  cleanly.

### M4 Staff records

- [ ] Migration: staff enums, staff, staff_subjects
- [ ] List with filters (type, department, status), staff count summary by type/department
- [ ] Add / edit with photo, department, designation, subjects
- [ ] Mark as left; "Left staff" view
- **Done when:** staff can be managed and the counts are correct.

### M5 Student attendance

- [ ] Migration: holidays, attendance enum, student_attendance, report functions
- [ ] Holiday calendar (Settings + calendar view)
- [ ] Daily marking: class/section/date grid with "mark all present" and bulk save; warns on
      holidays and Sundays; editable for past dates
- [ ] Monthly register (students × days) and yearly summary, both printable
- [ ] Low-attendance list for a date range (threshold from settings)
- **Done when:** a class can be marked in under a minute and the reports match the raw data.

### M6 Staff attendance and leave

- [ ] Migration: staff_attendance, leave_types, staff_leaves, `leave_balances`,
      `staff_monthly_attendance()`
- [ ] Daily staff marking grid
- [ ] Leave entry with balance check; leave types in Settings
- [ ] Monthly staff summary (the payroll input), printable
- **Done when:** the monthly summary shows correct paid and unpaid days, including leaves.

### M7 Student fees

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

### M8 Staff salary

- [ ] Migration: structures, components, staff components, advances, payroll tables, functions
- [ ] Salary setup per staff (basic + allowances/deductions); components in Settings
- [ ] Advances: record and track recovery
- [ ] Monthly payroll: run → review/adjust draft → finalize → mark paid
- [ ] Printable payslips (single and bulk)
- [ ] Salary reports: monthly sheet, by department, per-staff yearly history
- **Done when:** a payroll run matches hand-calculated deductions for absences and advances.

### M9 Transport

- [ ] Migration: vehicles, drivers, routes, stops, student_transport; extend
      `generate_fee_invoices` with transport
- [ ] Vehicles, drivers, routes + stops CRUD
- [ ] Assign students to a route/stop (from the route page and the student profile)
- [ ] Route-wise student list (printable)
- [ ] Vehicle page shows its expenses (after M10)
- **Done when:** assigned students get the transport fare on their next invoice.

### M10 Expenses

- [ ] Migration: categories, expenses, views
- [ ] Expense entry/list with filters (date range, category, vehicle)
- [ ] Monthly and yearly totals by category (table + chart), printable
- **Done when:** totals match entries for any month or year.

### M11 Income and financial summary

- [ ] Migration: income categories, other_income, summary views, comparison function
- [ ] Other income entry/list
- [ ] Monthly income report (fees + other)
- [ ] Income vs expenses vs salaries (monthly, with net) and yearly comparison
- [ ] Export to Excel (`exceljs`) and PDF (print page)
- **Done when:** the summary reconciles with the fees, expenses and payroll modules.

### M12 Dashboard and reports

- [ ] Migration: `dashboard_stats()`, `dashboard_charts()`
- [ ] Dashboard: stat cards, collection vs expense chart, attendance trend, class strength
- [ ] Reports hub page linking every print-ready report with the school logo
- **Done when:** the dashboard numbers match the module reports.

### M13 Import, backup, deployment and handover

- [ ] Excel templates + import wizard for students and staff (validate, preview, import)
- [ ] `.github/workflows/backup.yml` nightly `pg_dump` + encryption + artifact; restore tested
- [ ] Production: Supabase project linked, migrations pushed, bucket, auth settings, email
      templates
- [ ] Vercel deployment with env vars; custom domain (if provided)
- [ ] Owner account created; client users invited; client data imported
- [ ] README updated (setup, deploy, backup/restore); training session
- **Done when:** the client is using the live system with their own data.

---

## 6. Pakistan-specific conventions

- Currency: `new Intl.NumberFormat("en-PK", { style: "currency", currency: "PKR",
maximumFractionDigits: 0 })`, which displays as `Rs 12,500`.
- Dates are displayed as `dd/MM/yyyy`, with months as `MMM yyyy`. "Today" is always computed in
  `Asia/Karachi` (`todayPK()` in TS, `today_pk()` in SQL). Never use the server's UTC date.
- CNIC / B-Form numbers: stored with dashes, validated with `^\d{5}-\d{7}-\d$`.
- Phone: `03XX-XXXXXXX` (validated loosely; stored as entered).
- Academic year: configurable, default April → March. The weekly off day is Sunday.

## 7. Inputs needed from the client

- [ ] School name and logo
- [ ] Class and section list
- [ ] Fee amounts per class (and any annual/one-time charges)
- [ ] Current student and staff lists in Excel
- [ ] Names, emails and roles of the people who will log in
- [ ] One contact person for feedback (1–2 day turnaround)
