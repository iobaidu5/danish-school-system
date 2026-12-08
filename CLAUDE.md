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

supabase login                      # once per machine
supabase link --project-ref <ref>   # once per clone
supabase migration new <name>       # creates supabase/migrations/<timestamp>_<name>.sql
supabase db push --dry-run          # show which migrations would be applied
supabase db push                    # apply new migrations to the linked hosted project
supabase test db --linked           # pgTAP tests in supabase/tests/ against the linked project
supabase gen types typescript --linked > src/types/database.types.ts
```

The dev machine runs Windows with PowerShell and the Supabase CLI. **No Docker / local Supabase
stack:** the owner decided (8 Dec 2026) to develop directly against the hosted Supabase project, and
the machine has little free disk space. So every migration is applied with `supabase db push`, which
changes the shared hosted database: confirm with the user before pushing, run `--dry-run` first,
and keep migrations additive. `seed.sql` is not pushed (it holds a fake dev login and demo rows).

**Supabase account:** the hosted project is `kvfavolvnxrdkeoeiyqe` ("danishschoolsystem", Singapore)
in the developer's **personal** account. The machine's default `supabase login` is a different
(GrowYourpropfirm) account that must never be used for this project. Run every CLI command with the
personal token from `.env.local` set for that process only, e.g. in PowerShell:
`$env:SUPABASE_ACCESS_TOKEN = "<SUPABASE_ACCESS_TOKEN from .env.local>"; supabase db push`
(`SUPABASE_DB_PASSWORD` from `.env.local` likewise). `supabase test db` needs Docker, so run pgTAP
files through the Management API (`POST /v1/projects/<ref>/database/query`) wrapped in a `do`
block that raises at the end, so all test changes roll back.

Dev login: create a user in the Supabase dashboard (Authentication → Users → Add user) and put its
email and password in `.env.local` as `AUTH_BYPASS_EMAIL` / `AUTH_BYPASS_PASSWORD`. With
`AUTH_BYPASS=true`, `npm run dev` signs in as that user automatically (dev only; removed after M1).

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
  a migration that has been applied or committed; add a new one. Reference data the app needs (default
  permissions, fee heads, categories) goes in migrations with `on conflict do nothing`; demo rows
  go in `seed.sql`, which is never pushed.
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
- Permissions: the `role_permissions` matrix (role × module × view/edit). RLS enforces it through
  `public.has_permission(module, action)`. In M0 that function is a placeholder (any signed-in
  user); M1 replaces its body, so policies never change. The UI hides nav items and buttons with
  `hasPermission()` from `src/lib/session.ts`, but UI checks are only for convenience; RLS is the
  real guard.
- Module keys are listed in PLAN.md §3. A new module needs its key added to the seed matrix and
  to `src/config/navigation.ts`.

## Code conventions

- **Feature folders:** `src/features/<module>/{schema.ts, queries.ts, actions.ts, components/}`.
  Routes in `src/app/(dashboard)/<module>/` stay thin and compose feature components.
- **Reads:** async Server Components call `queries.ts` functions (`import "server-only"`) using
  `createClient()` from `src/lib/supabase/server.ts`.
- **Writes:** Server Actions in `actions.ts` (`"use server"`). Always (helpers in
  `src/lib/actions.ts`):
  1. Check permission: `denyUnlessAllowed(module)`
  2. Validate with the module's zod schema: `parseInput(schema, input)`
  3. Call Supabase; map errors with `dbError(error, "What")`
  4. Return `ActionResult`: `{ ok: true, data? } | { ok: false, error: string }`
  5. `revalidatePath()`

  Don't throw for expected errors. Show results with `toast` from sonner.

- **Forms:** react-hook-form + `zodResolver` + `Controller` + shadcn `Field`/`FieldLabel`/
  `FieldError`. Follow `src/app/login/login-form.tsx`. Share one zod schema between the form and
  its action.
- **Forms:** use the field wrappers in `src/components/shared/form-fields.tsx` (`TextField`,
  `TextareaField`, `SelectField`, `DateField`, `MoneyField`, `CnicField`, `SwitchField`). Numbers
  from inputs use `z.coerce.number<string | number>()` with `useForm<z.input, unknown, z.output>`.
  Add/edit forms open in a `Dialog`; deletes go through `ConfirmDialog`. Photos use `PhotoUpload`.
- **Tables:** use the shared `DataTable` (`src/components/shared/data-table.tsx`, TanStack Table v9,
  define columns with `columnHelper<Row>()`). URL state via `nuqs` (`listParams`/`loadListParams`
  in `src/lib/search-params.ts`: `?q=` and `?page=`). Paginate server-side with `.range()` and
  pass `total`.
- **Pages** start with `PageHeader` (`src/components/layout/page-header.tsx`) for the title,
  description, module icon and primary actions. Unbuilt modules render `ModulePlaceholder`.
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
- **Design system (CMS look):** Inter for body text, Plus Jakarta Sans (`font-heading`) for
  headings, bold page titles. Controls are 36 px tall (`h-9`) with semibold buttons. Button
  variants: `default` (primary action), `outline`, `ghost`, `success`, `destructive` (solid,
  confirm dialogs), `destructive-soft` (inline). Badges: `success`, `warning`, `info`, `secondary`,
  `outline`. Tables have uppercase muted headers; numbers use `tabular-nums`. Cards use
  `CardHeader className="border-b"` for titled sections. Default theme is light.
- **UI components:** add them with `npx shadcn@latest add <name>`. `src/components/ui/*` carries
  DSS sizing tweaks (button, input, input-group, textarea, select, card, dialog, alert-dialog,
  table, badge, sidebar). Re-adding one with the CLI overwrites them, so re-apply the tweaks.
  Put reusable app components in `src/components/shared/`.
- **Style:** Prettier config is the authority (no semicolons, double quotes, width 100, sorted
  Tailwind classes). Use `@/` imports. No `any`. Keep comments for non-obvious "why".
- Use UK/Pakistani English in the UI ("Enrolment", "Cheque"). Keep labels short and plain for
  office staff.

## Module workflow (definition of done)

For each module, in order:

1. Read the module's section in PLAN.md and mark it `In progress`.
2. Write the migration(s): tables, enums, indexes, RLS policies, functions, views.
3. `supabase db push --dry-run`, then (with the user's OK) `supabase db push`. Add pgTAP tests
   for RLS and any non-trivial SQL function (each test file wraps in `begin … rollback`), then run
   `supabase test db --linked`.
4. Regenerate types.
5. Build the feature folder and routes, and update navigation and permissions.
6. `npm run lint`, `npm run typecheck` and `npm run build` all pass.
7. Check it in the browser (`npm run dev`) against the hosted project, including as a role that
   **should not** have access.
8. Tick the checklist in PLAN.md, set the status to `Done`, and commit with a message like
   `M2: student records`.

Commit only when the user has asked for commits for the current work, or as part of this
workflow once they have agreed to it.
