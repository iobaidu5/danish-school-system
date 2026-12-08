"use client"

import { PhotoUpload } from "@/components/shared/photo-upload"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { removeSchoolLogo, setSchoolLogo } from "@/features/settings/actions"

export function SchoolLogoCard({
  logoUrl,
  hasCustomLogo,
  canEdit,
}: {
  logoUrl: string
  hasCustomLogo: boolean
  canEdit: boolean
}) {
  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle>Logo</CardTitle>
        <CardDescription>
          Shown on printed documents.{" "}
          {hasCustomLogo ? "" : "Currently using the standard DSS logo."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {canEdit ? (
          <PhotoUpload
            path="school/logo"
            format="png"
            shape="wide"
            label="Logo"
            hint="PNG with a transparent background looks best."
            currentUrl={logoUrl}
            onUploaded={setSchoolLogo}
            onRemove={hasCustomLogo ? removeSchoolLogo : undefined}
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element -- signed URL
          <img
            src={logoUrl}
            alt="School logo"
            className="h-24 w-32 rounded-xl border object-contain p-1.5"
          />
        )}
      </CardContent>
    </Card>
  )
}
