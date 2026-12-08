import "server-only"

import type { User } from "@supabase/supabase-js"
import { redirect } from "next/navigation"
import { cache } from "react"

import type { ModuleKey } from "@/config/navigation"
import type { Role } from "@/config/roles"
import { createClient } from "@/lib/supabase/server"

export type { Role }

export type PermissionAction = "view" | "edit"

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
    // M1 replaces this with profiles.role.
    role: "owner",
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

/**
 * Whether the signed-in user may view/edit a module. These checks only hide UI; RLS is the guard.
 * Until M1 adds the role_permissions matrix, every signed-in user may do everything (this mirrors
 * the placeholder public.has_permission() in the foundation migration).
 */
export async function hasPermission(module: ModuleKey, action: PermissionAction) {
  void module
  void action
  return (await getUser()) !== null
}
