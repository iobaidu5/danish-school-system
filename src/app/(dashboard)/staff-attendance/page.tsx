import type { Metadata } from "next"

import { ModulePlaceholder } from "@/components/layout/module-placeholder"

export const metadata: Metadata = { title: "Staff Attendance" }

export default function Page() {
  return <ModulePlaceholder href="/staff-attendance" />
}
