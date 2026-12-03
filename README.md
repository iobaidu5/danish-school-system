# Danish School System

School management system built with Next.js (App Router), shadcn/ui and Supabase.

## Stack

| Area          | Library                                                         |
| ------------- | --------------------------------------------------------------- |
| Framework     | Next.js 16 (Cache Components), React 19, TypeScript             |
| Backend       | Supabase (Postgres, Auth, Storage) via `@supabase/ssr`          |
| UI            | shadcn/ui (`base-nova` style, Base UI primitives), Tailwind v4  |
| Icons         | lucide-react                                                    |
| Forms         | react-hook-form + zod + `@hookform/resolvers`                   |
| Tables        | `@tanstack/react-table` v9 (with shadcn `table`)                |
| Data fetching | `@tanstack/react-query`, `nuqs` for URL state (filters, paging) |
| Charts        | recharts (via shadcn `chart`)                                   |
| Dates         | date-fns, react-day-picker (shadcn `calendar`)                  |
| Theming       | next-themes (light / dark / system)                             |
| Toasts        | sonner                                                          |

## Getting started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Connect Supabase** — fill in `.env.local` (see `.env.example`) from your Supabase project's
   _Project Settings → API Keys_:

   ```
   NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```

3. **Create the first user** — in the Supabase dashboard go to _Authentication → Users → Add
   user_. To make them an admin, set their role in the SQL editor:

   ```sql
   update auth.users
   set raw_app_meta_data = raw_app_meta_data || '{"role": "admin"}'
   where email = 'you@school.com';
   ```

4. **Run the app**

   ```bash
   npm run dev
   ```

   Open http://localhost:3000 and sign in.

### Auth notes

- Public sign-up is not exposed in the UI; turn off _Allow new users to sign up_ in Supabase Auth
  settings so accounts are created only by admins (invite or add user).
- Roles live in `app_metadata.role` (`admin`, `teacher`, `student`, `parent`, `staff`), which users
  cannot edit themselves. Read it with `getUser()` from `src/lib/session.ts`.
- Email links (invites, password reset) should point to `/auth/confirm`. In _Authentication →
  Email Templates_ use `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=invite`
  (or `type=recovery`, etc.), and add your site URL under _URL Configuration_.

### Database types

After creating tables, generate TypeScript types and pass them to the clients
(`createBrowserClient<Database>` / `createServerClient<Database>`):

```bash
npx supabase gen types typescript --project-id <project-ref> --schema public > src/types/database.types.ts
```

## Scripts

| Script              | Purpose                              |
| ------------------- | ------------------------------------ |
| `npm run dev`       | Start the dev server                 |
| `npm run build`     | Production build                     |
| `npm run start`     | Serve the production build           |
| `npm run lint`      | ESLint                               |
| `npm run typecheck` | Generate route types + TypeScript    |
| `npm run format`    | Prettier (with Tailwind class order) |

## Project structure

```
src/
  app/
    (dashboard)/           # signed-in area (sidebar layout)
      dashboard/           # overview
      students/ teachers/ classes/ subjects/ timetable/
      attendance/ exams/ fees/ announcements/ settings/
    auth/confirm/          # handles Supabase email links
    login/                 # sign-in page
  components/
    layout/                # sidebar, header, page header, placeholders
    ui/                    # shadcn components (managed by the shadcn CLI)
  config/navigation.ts     # sidebar items — add new modules here
  lib/
    supabase/client.ts     # browser client (Client Components)
    supabase/server.ts     # server client (Server Components, Actions, Route Handlers)
    supabase/proxy.ts      # session refresh + auth redirects
    session.ts             # getUser / requireUser helpers
  proxy.ts                 # Next.js proxy (middleware) entry
```

## Adding shadcn components

```bash
npx shadcn@latest add <component>
```
