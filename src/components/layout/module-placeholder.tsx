import { CalendarClockIcon } from "lucide-react"
import { notFound } from "next/navigation"

import { PageHeader } from "@/components/layout/page-header"
import { Badge } from "@/components/ui/badge"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { navItems } from "@/config/navigation"

const DEMO_DAY = { 1: "Sat 12 Dec", 2: "Sat 19 Dec", 3: "Sat 26 Dec" } as const

/** Shown for a module that hasn't been built yet, with when it is scheduled (PLAN.md §0). */
export function ModulePlaceholder({ href }: { href: string }) {
  const item = navItems.find((navItem) => navItem.href === href)
  if (!item) notFound()

  return (
    <>
      <PageHeader title={item.title} description={item.description} icon={item.icon} />
      <Empty className="flex-1 rounded-xl border border-dashed bg-card">
        <EmptyHeader>
          <EmptyMedia variant="icon" className="size-12 bg-primary/10 text-primary">
            <item.icon className="size-6" />
          </EmptyMedia>
          <EmptyTitle className="font-heading text-lg font-bold">
            {item.title} is on the way
          </EmptyTitle>
          <EmptyDescription>
            This module is part of the Week {item.week} release and will be ready for the demo on{" "}
            {DEMO_DAY[item.week]}.
          </EmptyDescription>
        </EmptyHeader>
        <Badge variant="info" className="h-6 px-2.5">
          <CalendarClockIcon />
          Week {item.week} · {item.milestone}
        </Badge>
      </Empty>
    </>
  )
}
