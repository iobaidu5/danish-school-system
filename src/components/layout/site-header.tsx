"use client"

import { CalendarDaysIcon } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { ThemeToggle } from "@/components/theme-toggle"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { findNavItem, navigation, settingsNavigation } from "@/config/navigation"

export function SiteHeader({ today, session }: { today: string; session: string | null }) {
  const pathname = usePathname()
  const current = findNavItem(pathname)
  const group = navigation.find((g) => current && g.items.includes(current))
  const subPage =
    current?.href === "/settings" && pathname !== "/settings"
      ? settingsNavigation.find((item) => item.href === pathname)
      : undefined

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-3 border-b bg-card/95 px-4 backdrop-blur supports-backdrop-filter:bg-card/80 md:px-6">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="h-5 data-vertical:self-center" />
      <Breadcrumb>
        <BreadcrumbList className="text-[0.8rem]">
          <BreadcrumbItem className="hidden md:inline-flex">
            <BreadcrumbLink render={<Link href="/dashboard" />}>Home</BreadcrumbLink>
          </BreadcrumbItem>
          {current && current.href !== "/dashboard" && (
            <>
              {group && (
                <>
                  <BreadcrumbSeparator className="hidden md:block" />
                  <BreadcrumbItem className="hidden md:inline-flex">{group.label}</BreadcrumbItem>
                </>
              )}
              <BreadcrumbSeparator className="hidden md:block" />
              <BreadcrumbItem>
                {subPage ? (
                  <BreadcrumbLink render={<Link href={current.href} />}>
                    {current.title}
                  </BreadcrumbLink>
                ) : (
                  <BreadcrumbPage className="font-semibold">{current.title}</BreadcrumbPage>
                )}
              </BreadcrumbItem>
              {subPage && (
                <>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage className="font-semibold">{subPage.title}</BreadcrumbPage>
                  </BreadcrumbItem>
                </>
              )}
            </>
          )}
        </BreadcrumbList>
      </Breadcrumb>

      <div className="ml-auto flex items-center gap-3">
        <div className="hidden items-center gap-2 text-sm text-muted-foreground lg:flex">
          <CalendarDaysIcon className="size-4" />
          <span className="font-medium">{today}</span>
        </div>
        {session && (
          <span className="hidden rounded-full border border-primary/15 bg-primary/8 px-3 py-1 text-xs font-semibold text-primary sm:inline-flex dark:bg-primary/15">
            Session {session}
          </span>
        )}
        <Separator orientation="vertical" className="h-5 data-vertical:self-center" />
        <ThemeToggle />
      </div>
    </header>
  )
}
