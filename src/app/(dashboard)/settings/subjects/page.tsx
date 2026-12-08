import type { Metadata } from "next"

import { SubjectsManager } from "@/features/settings/components/subjects-manager"
import { listSubjects } from "@/features/settings/queries"
import { hasPermission } from "@/lib/session"

export const metadata: Metadata = { title: "Subjects" }

export default async function SubjectsPage() {
  const [subjects, canEdit] = await Promise.all([listSubjects(), hasPermission("settings", "edit")])
  return <SubjectsManager subjects={subjects} canEdit={canEdit} />
}
