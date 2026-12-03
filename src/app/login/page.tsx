import { SchoolIcon } from "lucide-react"
import type { Metadata } from "next"

import { LoginForm } from "@/app/login/login-form"
import { siteConfig } from "@/config/navigation"

export const metadata: Metadata = { title: "Sign in" }

export default function LoginPage() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted p-6 md:p-10">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <div className="flex items-center gap-2 self-center font-medium">
          <div className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <SchoolIcon className="size-4" />
          </div>
          {siteConfig.name}
        </div>
        <LoginForm />
      </div>
    </div>
  )
}
