import type { Metadata } from "next"

import { ClassesManager } from "@/features/settings/components/classes-manager"
import { listClassesWithSections } from "@/features/settings/queries"
import { hasPermission } from "@/lib/session"

export const metadata: Metadata = { title: "Classes & sections" }

export default async function ClassesPage() {
  const [classes, canEdit] = await Promise.all([
    listClassesWithSections(),
    hasPermission("settings", "edit"),
  ])
  return <ClassesManager classes={classes} canEdit={canEdit} />
}
