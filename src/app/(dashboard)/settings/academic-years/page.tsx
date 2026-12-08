import type { Metadata } from "next"

import { AcademicYears } from "@/features/settings/components/academic-years"
import { listAcademicYears } from "@/features/settings/queries"
import { hasPermission } from "@/lib/session"

export const metadata: Metadata = { title: "Academic years" }

export default async function AcademicYearsPage() {
  const [years, canEdit] = await Promise.all([
    listAcademicYears(),
    hasPermission("settings", "edit"),
  ])
  return <AcademicYears years={years} canEdit={canEdit} />
}
