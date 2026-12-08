import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"

import { authBypass, devCredentials } from "@/lib/auth-bypass"
import type { Database } from "@/types/database.types"

const PUBLIC_PATHS = ["/login", "/auth"]

/** Refreshes the Supabase session cookie and redirects based on auth state. */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request })

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
          Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value))
        },
      },
    }
  )

  // Do not run code between createServerClient and getClaims(): it refreshes the session.
  const { data } = await supabase.auth.getClaims()
  let isSignedIn = Boolean(data?.claims)

  const { pathname } = request.nextUrl
  const isPublic = PUBLIC_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`))

  // Dev only: sign in as the seeded user instead of showing the login page.
  // The session cookies land on both the request and the response through setAll above.
  if (!isSignedIn && !isPublic && authBypass) {
    const { error } = await supabase.auth.signInWithPassword(devCredentials)
    isSignedIn = !error
  }

  if (!isSignedIn && !isPublic) {
    return redirectWithCookies(request, response, "/login", { next: pathname })
  }

  if (isSignedIn && pathname === "/login") {
    return redirectWithCookies(request, response, "/dashboard")
  }

  return response
}

// Redirects must carry over any refreshed session cookies, or the user gets signed out.
function redirectWithCookies(
  request: NextRequest,
  response: NextResponse,
  pathname: string,
  params: Record<string, string> = {}
) {
  const url = request.nextUrl.clone()
  url.pathname = pathname
  url.search = new URLSearchParams(params).toString()

  const redirect = NextResponse.redirect(url)
  response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie))
  return redirect
}
