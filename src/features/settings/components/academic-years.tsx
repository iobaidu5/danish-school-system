"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { CheckCircle2Icon, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react"
import { useState, useTransition } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { columnHelper, DataTable } from "@/components/shared/data-table"
import { DateField, TextField } from "@/components/shared/form-fields"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { FieldGroup } from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"
import {
  deleteAcademicYear,
  saveAcademicYear,
  setCurrentAcademicYear,
} from "@/features/settings/actions"
import type { AcademicYear } from "@/features/settings/queries"
import { academicYearSchema, type AcademicYearValues } from "@/features/settings/schema"
import { formatDateLong } from "@/lib/format"

const col = columnHelper<AcademicYear>()

export function AcademicYears({ years, canEdit }: { years: AcademicYear[]; canEdit: boolean }) {
  const [editing, setEditing] = useState<AcademicYear | "new" | null>(null)

  const columns = col.columns([
    col.accessor("name", {
      header: "Session",
      cell: (info) => <span className="font-semibold">{info.getValue()}</span>,
    }),
    col.display({
      id: "period",
      header: "Period",
      cell: ({ row }) => (
        <span className="text-muted-foreground tabular-nums">
          {formatDateLong(row.original.start_date)} – {formatDateLong(row.original.end_date)}
        </span>
      ),
    }),
    col.accessor("is_current", {
      header: "Status",
      cell: (info) =>
        info.getValue() ? (
          <Badge variant="success">
            <CheckCircle2Icon />
            Current
          </Badge>
        ) : (
          <Badge variant="outline">Past / upcoming</Badge>
        ),
    }),
    col.display({
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) =>
        canEdit ? (
          <YearActions year={row.original} onEdit={() => setEditing(row.original)} />
        ) : null,
    }),
  ])

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold">Academic years</h2>
          <p className="text-sm text-muted-foreground">
            The current session is used for admissions, attendance, fees and exams.
          </p>
        </div>
        {canEdit && (
          <Button onClick={() => setEditing("new")}>
            <PlusIcon data-icon="inline-start" />
            Add year
          </Button>
        )}
      </div>

      <DataTable
        columns={columns}
        data={years}
        getRowId={(y) => y.id}
        emptyTitle="No academic years"
        emptyDescription="Add the current session to get started."
      />

      <YearDialog
        key={editing === "new" ? "new" : (editing?.id ?? "closed")}
        year={editing === "new" ? null : editing}
        open={editing !== null}
        onClose={() => setEditing(null)}
      />
    </>
  )
}

function YearActions({ year, onEdit }: { year: AcademicYear; onEdit: () => void }) {
  const [pending, startTransition] = useTransition()

  return (
    <div className="flex items-center justify-end gap-1">
      {!year.is_current && (
        <Button
          variant="outline"
          size="sm"
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              const result = await setCurrentAcademicYear(year.id)
              if (result.ok) toast.success(`${year.name} is now the current session`)
              else toast.error(result.error)
            })
          }
        >
          {pending ? <Spinner /> : <CheckCircle2Icon data-icon="inline-start" />}
          Make current
        </Button>
      )}
      <Button variant="ghost" size="icon-sm" onClick={onEdit} aria-label={`Edit ${year.name}`}>
        <PencilIcon />
      </Button>
      {!year.is_current && (
        <ConfirmDialog
          trigger={
            <Button
              variant="ghost"
              size="icon-sm"
              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
              aria-label={`Delete ${year.name}`}
            >
              <Trash2Icon />
            </Button>
          }
          title={`Delete ${year.name}?`}
          description="Only years with no records attached can be deleted."
          successMessage={`${year.name} deleted`}
          onConfirm={() => deleteAcademicYear(year.id)}
        />
      )}
    </div>
  )
}

function suggestNextYear(): AcademicYearValues {
  // Sessions run April to March.
  const now = new Date()
  const start = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1
  return {
    name: `${start}-${String((start + 1) % 100).padStart(2, "0")}`,
    start_date: `${start}-04-01`,
    end_date: `${start + 1}-03-31`,
  }
}

function YearDialog({
  year,
  open,
  onClose,
}: {
  year: AcademicYear | null
  open: boolean
  onClose: () => void
}) {
  const form = useForm<AcademicYearValues>({
    resolver: zodResolver(academicYearSchema),
    defaultValues: year
      ? { name: year.name, start_date: year.start_date, end_date: year.end_date }
      : suggestNextYear(),
  })

  async function onSubmit(values: AcademicYearValues) {
    const result = await saveAcademicYear(year?.id ?? null, values)
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    toast.success(year ? "Academic year updated" : `${values.name} added`)
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{year ? `Edit ${year.name}` : "Add academic year"}</DialogTitle>
          <DialogDescription>Sessions normally run from April to March.</DialogDescription>
        </DialogHeader>
        <form id="year-form" onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <FieldGroup className="grid gap-5 sm:grid-cols-2">
            <TextField
              control={form.control}
              name="name"
              label="Session name"
              placeholder="2026-27"
              required
              className="sm:col-span-2"
            />
            <DateField control={form.control} name="start_date" label="Starts" required />
            <DateField control={form.control} name="end_date" label="Ends" required />
          </FieldGroup>
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="year-form" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting && <Spinner />}
            {year ? "Save changes" : "Add year"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
