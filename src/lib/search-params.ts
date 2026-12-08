// "nuqs/server" has no "use client" marker, so these parsers work in Server and Client Components.
import { createLoader, parseAsInteger, parseAsString } from "nuqs/server"

export const PAGE_SIZE = 25

/** URL state shared by every list page: `?q=search&page=2`. */
export const listParams = {
  q: parseAsString.withDefault(""),
  page: parseAsInteger.withDefault(1),
}

export const loadListParams = createLoader(listParams)

/** Row range for Supabase `.range(from, to)` (inclusive). */
export function pageRange(page: number, pageSize = PAGE_SIZE) {
  const safePage = Math.max(1, page)
  const from = (safePage - 1) * pageSize
  return { from, to: from + pageSize - 1 }
}

/** Escapes a search term for use inside a PostgREST `ilike` / `or()` filter. */
export function searchPattern(q: string) {
  return `%${q.trim().replace(/[%_,()\\]/g, (c) => `\\${c}`)}%`
}
