"use client"

import { deleteSubject, saveSubject } from "@/features/settings/actions"
import { NamedListManager } from "@/features/settings/components/named-list-manager"
import type { Subject } from "@/features/settings/queries"

export function SubjectsManager({ subjects, canEdit }: { subjects: Subject[]; canEdit: boolean }) {
  return (
    <NamedListManager
      items={subjects}
      canEdit={canEdit}
      noun="subject"
      title="Subjects"
      description="Names are printed on the DMC exactly as written here."
      withCode
      deleteHint="Subjects used in marks or staff records can't be deleted; mark them inactive instead."
      onSave={saveSubject}
      onDelete={deleteSubject}
    />
  )
}
