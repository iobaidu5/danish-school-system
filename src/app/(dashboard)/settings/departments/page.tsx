import type { Metadata } from "next"

import { DepartmentsManager } from "@/features/settings/components/departments-manager"
import { listDepartments } from "@/features/settings/queries"
import { hasPermission } from "@/lib/session"

export const metadata: Metadata = { title: "Departments" }

export default async function DepartmentsPage() {
  const [departments, canEdit] = await Promise.all([
    listDepartments(),
    hasPermission("settings", "edit"),
  ])
  return <DepartmentsManager departments={departments} canEdit={canEdit} />
}
