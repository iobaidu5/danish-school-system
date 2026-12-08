import type { Metadata } from "next"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { SchoolLogoCard } from "@/features/settings/components/school-logo-card"
import { SchoolProfileForm } from "@/features/settings/components/school-profile-form"
import { getSchoolLogoUrl, getSchoolSettings } from "@/features/settings/queries"
import { hasPermission } from "@/lib/session"

export const metadata: Metadata = { title: "School profile" }

export default async function SchoolProfilePage() {
  const [settings, logoUrl, canEdit] = await Promise.all([
    getSchoolSettings(),
    getSchoolLogoUrl(),
    hasPermission("settings", "edit"),
  ])

  if (!settings) {
    return (
      <Alert variant="destructive">
        <AlertTitle>School profile not found</AlertTitle>
        <AlertDescription>
          The database hasn&apos;t been set up yet. Run the migrations and reload this page.
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <>
      <SchoolLogoCard
        logoUrl={logoUrl}
        hasCustomLogo={Boolean(settings.logo_path)}
        canEdit={canEdit}
      />
      <SchoolProfileForm settings={settings} canEdit={canEdit} />
    </>
  )
}
