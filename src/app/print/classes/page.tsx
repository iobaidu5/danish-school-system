import type { Metadata } from "next"

import { PrintLayout } from "@/components/shared/print-layout"
import { getCurrentAcademicYear, listClassesWithSections } from "@/features/settings/queries"
import { requireUser } from "@/lib/session"

export const metadata: Metadata = { title: "Classes & sections" }

export default async function PrintClassesPage() {
  await requireUser()
  const [classes, year] = await Promise.all([listClassesWithSections(), getCurrentAcademicYear()])
  const active = classes.filter((c) => c.is_active)

  return (
    <PrintLayout title="Classes & Sections" subtitle={year ? `Session ${year.name}` : undefined}>
      <table className="print-table">
        <thead>
          <tr>
            <th className="w-12">#</th>
            <th>Class</th>
            <th>Sections</th>
            <th className="w-28 text-right">No. of sections</th>
          </tr>
        </thead>
        <tbody>
          {active.map((c, i) => (
            <tr key={c.id}>
              <td className="tabular-nums">{i + 1}</td>
              <td className="font-semibold">{c.name}</td>
              <td>{c.sections.map((s) => s.name).join(", ") || "—"}</td>
              <td className="text-right tabular-nums">{c.sections.length}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={3}>Total</td>
            <td className="text-right tabular-nums">
              {active.reduce((n, c) => n + c.sections.length, 0)}
            </td>
          </tr>
        </tfoot>
      </table>
    </PrintLayout>
  )
}
