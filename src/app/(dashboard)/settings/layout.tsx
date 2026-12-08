import { SettingsIcon } from "lucide-react"

import { PageHeader } from "@/components/layout/page-header"
import { SettingsNav } from "@/features/settings/components/settings-nav"

export default function SettingsLayout({ children }: LayoutProps<"/settings">) {
  return (
    <>
      <PageHeader
        title="Settings"
        description="School details and the lists used across the system."
        icon={SettingsIcon}
      />
      <div className="grid gap-6 lg:grid-cols-[17rem_1fr]">
        <aside className="lg:sticky lg:top-22 lg:self-start">
          <SettingsNav />
        </aside>
        <div className="flex min-w-0 flex-col gap-6">{children}</div>
      </div>
    </>
  )
}
