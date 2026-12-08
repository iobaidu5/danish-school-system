/**
 * TEMPORARY dev convenience: skips the login screen by signing in automatically as the seeded local
 * user (supabase/seed.sql), so every query still runs through real Supabase Auth and RLS.
 * Only active in `npm run dev` with AUTH_BYPASS=true in .env.local, never in a production build.
 * Remove this file and its call site (src/lib/supabase/proxy.ts) once M1 is done.
 */
export const authBypass =
  process.env.NODE_ENV === "development" && process.env.AUTH_BYPASS === "true"

export const devCredentials = {
  email: process.env.AUTH_BYPASS_EMAIL ?? "owner@dss.local",
  password: process.env.AUTH_BYPASS_PASSWORD ?? "dss-dev-2026",
}
