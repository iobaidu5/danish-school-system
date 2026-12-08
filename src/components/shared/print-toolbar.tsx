"use client"

import { ArrowLeftIcon, PrinterIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

/** On-screen controls above a printable page; hidden when printing. */
export function PrintToolbar({ title }: { title: string }) {
  return (
    <div className="mx-auto mb-4 flex w-[210mm] max-w-full items-center justify-between gap-3 px-2 print:hidden">
      <Button
        variant="outline"
        onClick={() => (window.history.length > 1 ? window.history.back() : window.close())}
      >
        <ArrowLeftIcon data-icon="inline-start" />
        Back
      </Button>
      <p className="hidden text-sm text-muted-foreground sm:block">
        Use <span className="font-semibold">Save as PDF</span> in the print dialog for a PDF copy.
      </p>
      <Button onClick={() => window.print()} aria-label={`Print ${title}`}>
        <PrinterIcon data-icon="inline-start" />
        Print
      </Button>
    </div>
  )
}
