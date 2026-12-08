import "server-only"

import type { PostgrestError } from "@supabase/supabase-js"
import type { z } from "zod"

import type { ModuleKey } from "@/config/navigation"
import { hasPermission } from "@/lib/session"

/** What every Server Action returns. Expected failures are values, never thrown. */
export type ActionResult<T = undefined> = { ok: true; data?: T } | { ok: false; error: string }

/** Returns an error result if the user may not edit `module`, otherwise null. */
export async function denyUnlessAllowed(module: ModuleKey): Promise<ActionResult<never> | null> {
  return (await hasPermission(module, "edit"))
    ? null
    : { ok: false, error: "You don't have permission to make this change." }
}

/** Validates input with the shared zod schema; returns the first message on failure. */
export function parseInput<S extends z.ZodType>(
  schema: S,
  input: unknown
): { ok: true; data: z.infer<S> } | { ok: false; error: string } {
  const result = schema.safeParse(input)
  if (result.success) return { ok: true, data: result.data }
  return { ok: false, error: result.error.issues[0]?.message ?? "Please check the form." }
}

/** Turns a Postgres error into a sentence office staff can act on. */
export function dbError(error: PostgrestError, what = "This record"): ActionResult<never> {
  switch (error.code) {
    case "23505":
      return { ok: false, error: `${what} already exists.` }
    case "23503":
      return {
        ok: false,
        error: `${what} is still in use, so it can't be deleted. Mark it inactive instead.`,
      }
    case "23514":
      return { ok: false, error: "Some values are outside the allowed range." }
    case "42501":
      return { ok: false, error: "You don't have permission to make this change." }
    default:
      console.error(error)
      return { ok: false, error: "Something went wrong. Please try again." }
  }
}
