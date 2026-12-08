import type { Metadata } from "next"

import { ModulePlaceholder } from "@/components/layout/module-placeholder"

export const metadata: Metadata = { title: "Income & Finance" }

export default function Page() {
  return <ModulePlaceholder href="/finance" />
}
