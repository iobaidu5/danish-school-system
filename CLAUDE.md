# CLAUDE.md

## Project

School management system for **Danish School System KPK** (DSS, motto "Knowledge for Wisdom"),
Near Bypass Chowk, Fizagat, Mingora, Swat, Pakistan (currency PKR, English only, `Asia/Karachi`).
It is used only by the school's office team (owner, principal, accountant, admin staff). Students,
parents and teachers have no logins. It has 12 parts: students, guardians, student attendance,
fees, staff, staff attendance and leave, salary, transport, expenses, income and finance,
dashboard and reports, and users and security. Change request CR-1 adds Exams & DMC (marks entry
and printed Detailed Marks Certificates).

- **[PLAN.md](PLAN.md) is the source of truth** for scope, database design, build order (M0–M13)
  and progress. Read the relevant module section before starting work, and tick its checklist and
  status table when done.
- The client-approved requirements are in `School_Management_System_Development_Plan.pdf`.
- We build **one module at a time**, each with its own Supabase migration. Don't start the next
  module until the current one meets its "Done when" line.
- The schedule is **3 weeks with a live deploy and client demo at the end of each week** (PLAN.md
  §0). Each week's modules must be finished, pushed and deployed by its demo day. Follow the weekly
  release procedure in §0 and log client feedback in PLAN.md §9.

## Scope guard

Never build anything on PLAN.md's "Not included" list: parent/student/teacher logins,
SMS/WhatsApp/email, exam timetables/date sheets/seating/online results, timetable, library,
inventory, multi-campus, a second language, biometric devices, ID cards, document/bill storage,
automatic late fines, expense approvals, activity/audit log, custom report builder. Exams are in
scope **only** as CR-1 (marks entry, results, DMC print). If a request falls outside the 12 parts
and the recorded change requests, say it is a change request and add it to PLAN.md §1 before
doing it. Photos (student, staff, school logo) are in scope.

## Commands

```bash
npm run dev            # dev server at http://localhost:3000
npm run build          # production build
npm run lint           # eslint
npm run typecheck      # next typegen && tsc --noEmit
npm run format         # prettier (with tailwind class sorting)

supabase start                      # local stack (Docker must be running)
supabase stop
supabase migration new <name>       # creates supabase/migrations/<timestamp>_<name>.sql
supabase db reset                   # re-apply all migrations + seed.sql locally
supabase test db                    # pgTAP tests in supabase/tests/
supabase gen types typescript --local > src/types/database.types.ts
supabase db push                    # apply migrations to the linked hosted project (only when asked)
```

The dev machine runs Windows with PowerShell; the Supabase CLI and Docker are installed globally.

## Stack

Next.js 16 (App Router, `cacheComponents: true`), React 19, TypeScript strict, Tailwind v4,
shadcn/ui (`base-nova` style on **Base UI** primitives, not Radix), lucide-react,
react-hook-form + zod v4, TanStack Table v9, TanStack Query, nuqs, recharts, date-fns, sonner,
Supabase (`@supabase/ssr`).

### Next.js 16 notes

- This version is newer than most training data. Check `node_modules/next/dist/docs/` before
  relying on memory for APIs, config or conventions.
- Middleware is `src/proxy.ts` (exported `proxy` function), which calls `updateSession` in
  `src/lib/supabase/proxy.ts`.
- Cache Components is on. Anything that reads cookies, auth or per-request data must sit inside
  `<Suspense>`. Never put per-user or permission-dependent data in `"use cache"`.
- Route prop types (`PageProps<"/students/[id]">`, `LayoutProps`) come from `next typegen`, which
  `npm run typecheck` runs. `params` and `searchParams` are Promises.
- shadcn on Base UI composes with the `render` prop (e.g. `<SidebarMenuButton render={<Link href=… />}>`),
  not `asChild`.

## Supabase rules

- **Schema changes only go through new migration files** in `supabase/migrations/`. Never edit
  a migration that has been applied or committed; add a new one. Make migrations re-runnable on
  `db reset` (seed data lives in `seed.sql`, except reference data needed in production, such as
  default permissions, fee heads and categories, which goes in migrations).
- **Every table has RLS enabled** with policies using `public.has_permission('<module>', 'view')`
  for select and `'edit'` for insert/update/delete. No table is left without policies.
- Follow PLAN.md's table conventions: uuid `id`, `created_at`, `updated_at` via the
  `set_updated_at()` trigger, `created_by default auth.uid()`, money as `numeric(12,2)`.
- Multi-row or must-be-atomic operations go in SQL functions called through `supabase.rpc()`:
  invoice generation, payments, payroll, promotion. Functions that bypass RLS are
  `security definer` with `set search_path = ''`, use fully-qualified names, and check
  `has_permission()` themselves.
- Reporting uses SQL views and functions; don't aggregate large datasets in JS. Views use
  `with (security_invoker = true)` so RLS applies.
- After every migration, regenerate `src/types/database.types.ts` and keep the clients typed with
  `Database`.
- Server-side auth checks use `supabase.auth.getUser()` / `getClaims()`, never `getSession()`.
- The secret key (`SUPABASE_SECRET_KEY`) is used only in `src/lib/supabase/admin.ts`
  (`import "server-only"`), for inviting and managing users. Never expose it to the client or use
  it for normal data access.
- Never run `supabase db push`, or anything else against the hosted project, unless the user
  asks.

## Roles and permissions

- Roles: `owner | principal | accountant | admin_staff`, stored in `public.profiles.role`.
  (`app_metadata.role` from the original scaffold/README is replaced in M1.)
- Permissions: the `role_permissions` matrix (role × module × view/edit). RLS enforces it. The UI
  also hides nav items and buttons using `getPermissions()` / `requirePermission()` from
  `src/lib/session.ts`, but UI checks are only for convenience; RLS is the real guard.
- Module keys are listed in PLAN.md §3. A new module needs its key added to the seed matrix and
  to `src/config/navigation.ts`.

## Code conventions

- **Feature folders:** `src/features/<module>/{schema.ts, queries.ts, actions.ts, components/}`.
  Routes in `src/app/(dashboard)/<module>/` stay thin and compose feature components.
- **Reads:** async Server Components call `queries.ts` functions (`import "server-only"`) using
  `createClient()` from `src/lib/supabase/server.ts`.
- **Writes:** Server Actions in `actions.ts` (`"use server"`). Always:
  1. Check permission
  2. Validate with the module's zod schema
  3. Call Supabase
  4. Return `{ ok: true, data? } | { ok: false, error: string }`
  5. `revalidatePath()`

  Don't throw for expected errors. Show results with `toast` from sonner.

- **Forms:** react-hook-form + `zodResolver` + `Controller` + shadcn `Field`/`FieldLabel`/
  `FieldError`. Follow `src/app/login/login-form.tsx`. Share one zod schema between the form and
  its action.
- **Tables:** use the shared `DataTable` (M0) with URL state via `nuqs` (search, filters, page).
  Paginate server-side with `.range()`.
- **Pages** start with `PageHeader` (`src/components/layout/page-header.tsx`) for the title,
  description and primary actions.
- **Formatting:** always use `src/lib/format.ts` (`formatPKR`, `formatDate`, `todayPK`,
  `formatCNIC`) and never hand-format money or dates. "Today" means `Asia/Karachi`.
- **Printing:** print views live under `src/app/print/...`, use `PrintLayout` (school name and
  logo header) and `@media print` styles. PDF export = browser "Save as PDF". Excel export =
  `exceljs`.
- **Brand:** the theme comes from the school logo (PLAN.md §6). Use the tokens (`primary`,
  `success`, `warning`, `destructive`, `info`, `sidebar-*`, `chart-1…5`) and never hard-code
  colours. Show the logo with `SchoolLogo` (`src/components/shared/school-logo.tsx`), and read the
  school name and motto from `siteConfig`. Printed documents also read the address and phones from
  `school_settings`. Don't edit the client's originals in `public/assets/`; derived files go in
  `public/brand/`.
- **UI components:** add them with `npx shadcn@latest add <name>`. Avoid hand-editing
  `src/components/ui/*`. Put reusable app components in `src/components/shared/`.
- **Style:** Prettier config is the authority (no semicolons, double quotes, width 100, sorted
  Tailwind classes). Use `@/` imports. No `any`. Keep comments for non-obvious "why".
- Use UK/Pakistani English in the UI ("Enrolment", "Cheque"). Keep labels short and plain for
  office staff.

## Module workflow (definition of done)

For each module, in order:

1. Read the module's section in PLAN.md and mark it `In progress`.
2. Write the migration(s): tables, enums, indexes, RLS policies, functions, views. Add demo rows
   to `supabase/seed.sql` where useful.
3. `supabase db reset` locally with no errors. Add pgTAP tests for RLS and any non-trivial SQL
   function, then run `supabase test db`.
4. Regenerate types.
5. Build the feature folder and routes, and update navigation and permissions.
6. `npm run lint`, `npm run typecheck` and `npm run build` all pass.
7. Check it in the browser (`npm run dev`) against local Supabase, including as a role that
   **should not** have access.
8. Tick the checklist in PLAN.md, set the status to `Done`, and commit with a message like
   `M2: student records`.

Commit only when the user has asked for commits for the current work, or as part of this
workflow once they have agreed to it.
