import type { Metadata } from "next"

import { LoginForm } from "@/app/login/login-form"
import { SchoolLogo } from "@/components/shared/school-logo"
import { siteConfig } from "@/config/navigation"

export const metadata: Metadata = { title: "Sign in" }

export default function LoginPage() {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      {/* Brand panel: the logo's indigo ring and green laurel, large screens only. */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-sidebar p-10 text-sidebar-foreground lg:flex">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-32 -bottom-32 size-112 rounded-full bg-sidebar-primary/20 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 -left-24 size-80 rounded-full bg-info/15 blur-3xl"
        />
        <p className="relative text-sm text-sidebar-foreground/70">{siteConfig.location}</p>
        <div className="relative flex flex-col items-start gap-8">
          <SchoolLogo size={260} priority className="rounded-2xl p-4" />
          <div className="space-y-2">
            <h1 className="text-4xl font-semibold tracking-tight">{siteConfig.name}</h1>
            <p className="text-lg font-medium text-sidebar-highlight">{siteConfig.tagline}</p>
          </div>
        </div>
        <p className="relative text-sm text-sidebar-foreground/70">School management system</p>
      </div>

      <div className="flex flex-col items-center justify-center gap-6 bg-muted p-6 md:p-10">
        <div className="flex w-full max-w-sm flex-col gap-6">
          <div className="flex flex-col items-center gap-3 text-center lg:hidden">
            <SchoolLogo size={120} priority className="rounded-xl p-2" />
            <div>
              <p className="font-semibold">{siteConfig.name}</p>
              <p className="text-sm text-muted-foreground">{siteConfig.tagline}</p>
            </div>
          </div>
          <LoginForm />
        </div>
      </div>
    </div>
  )
}
