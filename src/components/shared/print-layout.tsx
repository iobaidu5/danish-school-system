import { MapPinIcon, PhoneIcon } from "lucide-react"

import { PrintToolbar } from "@/components/shared/print-toolbar"
import { siteConfig } from "@/config/navigation"
import { getSchoolLogoUrl, getSchoolSettings } from "@/features/settings/queries"
import { formatDateLong, todayPK } from "@/lib/format"

/**
 * A4 printable document with the school letterhead. "Save as PDF" in the print dialog gives the PDF.
 * Server Component: reads the school profile, so render it inside <Suspense>.
 */
export async function PrintLayout({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle?: string
  children: React.ReactNode
}) {
  const [settings, logoUrl] = await Promise.all([getSchoolSettings(), getSchoolLogoUrl()])
  const name = settings?.name ?? siteConfig.name
  const phones = settings?.phones ?? []

  return (
    <div className="min-h-svh bg-muted py-8 print:bg-white print:py-0">
      <PrintToolbar title={title} />
      <article className="print-doc mx-auto w-[210mm] max-w-full bg-white px-[14mm] py-[12mm] text-[11pt] shadow-lg print:w-auto print:px-0 print:py-0 print:shadow-none">
        <header className="flex items-center gap-5 border-b-[3px] border-primary pb-4">
          {/* eslint-disable-next-line @next/next/no-img-element -- signed URL, printed as-is */}
          <img src={logoUrl} alt="" className="h-20 w-auto shrink-0 object-contain" />
          <div className="flex-1">
            <h1 className="font-heading text-[20pt] leading-tight font-extrabold text-primary">
              {name}
            </h1>
            {settings?.motto && (
              <p className="text-[10pt] font-semibold text-success italic">{settings.motto}</p>
            )}
            <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-0.5 text-[9pt] text-muted-foreground">
              {settings?.address && (
                <span className="inline-flex items-center gap-1">
                  <MapPinIcon className="size-3" />
                  {settings.address}
                </span>
              )}
              {phones.length > 0 && (
                <span className="inline-flex items-center gap-1">
                  <PhoneIcon className="size-3" />
                  {phones.join(", ")}
                </span>
              )}
            </div>
          </div>
        </header>

        <div className="mt-5 mb-4 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-heading text-[15pt] font-bold">{title}</h2>
            {subtitle && <p className="text-[10pt] text-muted-foreground">{subtitle}</p>}
          </div>
          <p className="text-[9pt] text-muted-foreground">Printed {formatDateLong(todayPK())}</p>
        </div>

        <div className="print-body">{children}</div>
      </article>
    </div>
  )
}
