import Image from "next/image"

import { siteConfig } from "@/config/navigation"
import { cn } from "@/lib/utils"

/**
 * The school emblem. The logo is 4:3 with a transparent background; it sits on a white plate so
 * the indigo ring stays visible on the indigo sidebar and in dark mode.
 */
export function SchoolLogo({
  size = 40,
  plate = true,
  priority,
  className,
}: {
  /** Rendered width in px; height follows the 4:3 ratio. */
  size?: number
  /** Draw the white rounded plate behind the emblem. */
  plate?: boolean
  priority?: boolean
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center",
        plate && "rounded-lg bg-white p-0.5 shadow-sm ring-1 ring-black/5",
        className
      )}
    >
      <Image
        src={siteConfig.logo}
        alt={`${siteConfig.name} logo`}
        width={size}
        height={Math.round((size * 3) / 4)}
        priority={priority}
        className="h-auto object-contain"
      />
    </span>
  )
}
