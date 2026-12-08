"use client"

import { deleteDepartment, saveDepartment } from "@/features/settings/actions"
import { NamedListManager } from "@/features/settings/components/named-list-manager"
import type { Department } from "@/features/settings/queries"

export function DepartmentsManager({
  departments,
  canEdit,
}: {
  departments: Department[]
  canEdit: boolean
}) {
  return (
    <NamedListManager
      items={departments}
      canEdit={canEdit}
      noun="department"
      title="Departments"
      description="Used to group staff on lists and payroll reports."
      deleteHint="Departments with staff can't be deleted; mark them inactive instead."
      onSave={saveDepartment}
      onDelete={deleteDepartment}
    />
  )
}
