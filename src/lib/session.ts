import "server-only"

import type { User } from "@supabase/supabase-js"
import { redirect } from "next/navigation"
import { cache } from "react"

import { createClient } from "@/lib/supabase/server"

export type Role = "admin" | "teacher" | "student" | "parent" | "staff"

export type AppUser = {
  id: string
  email: string
  name: string
  image: string | null
  role: Role
}

function toAppUser(user: User): AppUser {
  const email = user.email ?? ""
  return {
    id: user.id,
    email,
    name: user.user_metadata.full_name ?? user.user_metadata.name ?? email.split("@")[0],
    image: user.user_metadata.avatar_url ?? null,
    // Set via app_metadata (only writable server-side / by admins), never user_metadata.
    role: (user.app_metadata.role as Role | undefined) ?? "staff",
  }
}

/** The signed-in user, verified with Supabase Auth. Deduplicated per request. */
export const getUser = cache(async (): Promise<AppUser | null> => {
  const supabase = await createClient()
  const { data } = await supabase.auth.getUser()
  return data.user ? toAppUser(data.user) : null
})

/** Returns the signed-in user or redirects to the login page. */
export async function requireUser() {
  const user = await getUser()
  if (!user) redirect("/login")
  return user
}
