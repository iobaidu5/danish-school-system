import { notFound } from "next/navigation"

import { PageHeader } from "@/components/layout/page-header"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { navItems } from "@/config/navigation"

/** Scaffold for a module that hasn't been built yet. */
export function ModulePlaceholder({ href }: { href: string }) {
  const item = navItems.find((navItem) => navItem.href === href)
  if (!item) notFound()

  return (
    <div className="flex flex-1 flex-col gap-6">
      <PageHeader title={item.title} description={item.description} />
      <Empty className="flex-1 border border-dashed">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <item.icon />
          </EmptyMedia>
          <EmptyTitle>{item.title} is coming soon</EmptyTitle>
          <EmptyDescription>This module is scaffolded and ready to be built.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    </div>
  )
}
