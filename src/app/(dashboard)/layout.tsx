import { cookies } from "next/headers"
import { Suspense } from "react"

import { AppSidebar } from "@/components/layout/app-sidebar"
import { SiteHeader } from "@/components/layout/site-header"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { Spinner } from "@/components/ui/spinner"
import { getCurrentAcademicYear } from "@/features/settings/queries"
import { formatDateFull, todayPK } from "@/lib/format"
import { requireUser } from "@/lib/session"

// Everything here depends on the signed-in user, so it streams in behind one boundary.
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-svh items-center justify-center">
          <Spinner className="size-6 text-muted-foreground" />
        </div>
      }
    >
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  )
}

async function DashboardShell({ children }: { children: React.ReactNode }) {
  const user = await requireUser()
  const [cookieStore, year] = await Promise.all([cookies(), getCurrentAcademicYear()])
  const defaultOpen = cookieStore.get("sidebar_state")?.value !== "false"

  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <AppSidebar user={user} />
      <SidebarInset className="min-w-0">
        <SiteHeader today={formatDateFull(todayPK())} session={year?.name ?? null} />
        <main className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col gap-6 p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
