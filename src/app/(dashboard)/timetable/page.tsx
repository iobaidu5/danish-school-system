import type { Metadata } from "next"

import { ModulePlaceholder } from "@/components/layout/module-placeholder"

export const metadata: Metadata = { title: "Timetable" }

export default function Page() {
  return <ModulePlaceholder href="/timetable" />
}
