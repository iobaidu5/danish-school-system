import { Suspense } from "react"

import { Spinner } from "@/components/ui/spinner"

// Print pages read the signed-in user's data, so they stream behind one boundary.
export default function PrintRootLayout({ children }: LayoutProps<"/print">) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-svh items-center justify-center">
          <Spinner className="size-6 text-muted-foreground" />
        </div>
      }
    >
      {children}
    </Suspense>
  )
}
