"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { PencilIcon, PlusIcon, PrinterIcon, Trash2Icon, XIcon } from "lucide-react"
import Link from "next/link"
import { useState, useTransition } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { columnHelper, DataTable } from "@/components/shared/data-table"
import { SwitchField, TextField } from "@/components/shared/form-fields"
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
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Spinner } from "@/components/ui/spinner"
import { addSection, deleteClass, deleteSection, saveClass } from "@/features/settings/actions"
import type { ClassWithSections, Section } from "@/features/settings/queries"
import { classSchema, type ClassInput, type ClassValues } from "@/features/settings/schema"

const col = columnHelper<ClassWithSections>()

export function ClassesManager({
  classes,
  canEdit,
}: {
  classes: ClassWithSections[]
  canEdit: boolean
}) {
  const [editing, setEditing] = useState<ClassWithSections | "new" | null>(null)
  const sectionCount = classes.reduce((n, c) => n + c.sections.length, 0)
  const nextOrder = (classes.at(-1)?.sort_order ?? 0) + 10

  const columns = col.columns([
    col.accessor("sort_order", {
      header: "Order",
      cell: (info) => (
        <span className="inline-flex size-8 items-center justify-center rounded-md bg-muted text-xs font-bold text-muted-foreground tabular-nums">
          {info.row.index + 1}
        </span>
      ),
    }),
    col.accessor("name", {
      header: "Class",
      cell: (info) => <span className="text-[0.95rem] font-semibold">{info.getValue()}</span>,
    }),
    col.accessor("sections", {
      header: "Sections",
      cell: (info) => (
        <SectionChips classRow={info.row.original} sections={info.getValue()} canEdit={canEdit} />
      ),
    }),
    col.accessor("is_active", {
      header: "Status",
      cell: (info) =>
        info.getValue() ? (
          <Badge variant="success">Active</Badge>
        ) : (
          <Badge variant="secondary">Inactive</Badge>
        ),
    }),
    col.display({
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) =>
        canEdit ? (
          <div className="flex justify-end gap-1">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setEditing(row.original)}
              aria-label={`Edit ${row.original.name}`}
            >
              <PencilIcon />
            </Button>
            <ConfirmDialog
              trigger={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                  aria-label={`Delete ${row.original.name}`}
                >
                  <Trash2Icon />
                </Button>
              }
              title={`Delete ${row.original.name}?`}
              description="Classes that have students can't be deleted; mark them inactive instead."
              successMessage={`${row.original.name} deleted`}
              onConfirm={() => deleteClass(row.original.id)}
            />
          </div>
        ) : null,
    }),
  ])

  return (
    <>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold">Classes &amp; sections</h2>
          <p className="text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">{classes.length}</span> classes and{" "}
            <span className="font-semibold text-foreground">{sectionCount}</span> sections, listed
            in promotion order.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/print/classes" target="_blank" />}
          >
            <PrinterIcon data-icon="inline-start" />
            Print list
          </Button>
          {canEdit && (
            <Button onClick={() => setEditing("new")}>
              <PlusIcon data-icon="inline-start" />
              Add class
            </Button>
          )}
        </div>
      </div>

      <DataTable
        columns={columns}
        data={classes}
        getRowId={(c) => c.id}
        emptyTitle="No classes yet"
        emptyDescription="Add classes in the order students move up, from the youngest to the oldest."
      />

      <ClassDialog
        key={editing === "new" ? "new" : (editing?.id ?? "closed")}
        classRow={editing === "new" ? null : editing}
        nextOrder={nextOrder}
        open={editing !== null}
        onClose={() => setEditing(null)}
      />
    </>
  )
}

function SectionChips({
  classRow,
  sections,
  canEdit,
}: {
  classRow: ClassWithSections
  sections: Section[]
  canEdit: boolean
}) {
  const [pending, startTransition] = useTransition()

  function remove(section: Section) {
    startTransition(async () => {
      const result = await deleteSection(section.id)
      if (result.ok) toast.success(`${classRow.name} ${section.name} removed`)
      else toast.error(result.error)
    })
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {sections.length === 0 && <span className="text-sm text-muted-foreground">No sections</span>}
      {sections.map((section) => (
        <span
          key={section.id}
          className="inline-flex h-7 items-center gap-1 rounded-md border border-primary/15 bg-primary/8 pr-1 pl-2.5 text-xs font-bold text-primary dark:bg-primary/15"
        >
          {section.name}
          {canEdit && (
            <button
              type="button"
              disabled={pending}
              onClick={() => remove(section)}
              className="rounded-sm p-0.5 text-primary/60 hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
              aria-label={`Remove section ${section.name}`}
            >
              <XIcon className="size-3" />
            </button>
          )}
        </span>
      ))}
      {canEdit && <AddSectionButton classRow={classRow} />}
      {pending && <Spinner className="size-3.5" />}
    </div>
  )
}

function AddSectionButton({ classRow }: { classRow: ClassWithSections }) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState("")
  const [pending, startTransition] = useTransition()

  function submit(e: React.FormEvent) {
    e.preventDefault()
    startTransition(async () => {
      const result = await addSection({ class_id: classRow.id, name })
      if (!result.ok) {
        toast.error(result.error)
        return
      }
      toast.success(`Section ${name.toUpperCase()} added to ${classRow.name}`)
      setName("")
      setOpen(false)
    })
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button variant="outline" size="xs" className="h-7 border-dashed text-muted-foreground" />
        }
      >
        <PlusIcon />
        Section
      </PopoverTrigger>
      <PopoverContent className="w-64" align="start">
        <form onSubmit={submit} className="flex flex-col gap-3">
          <p className="text-sm font-semibold">New section in {classRow.name}</p>
          <Input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. C or Blue"
            maxLength={20}
          />
          <Button type="submit" size="sm" disabled={!name.trim() || pending}>
            {pending && <Spinner />}
            Add section
          </Button>
        </form>
      </PopoverContent>
    </Popover>
  )
}

function ClassDialog({
  classRow,
  nextOrder,
  open,
  onClose,
}: {
  classRow: ClassWithSections | null
  nextOrder: number
  open: boolean
  onClose: () => void
}) {
  const form = useForm<ClassInput, unknown, ClassValues>({
    resolver: zodResolver(classSchema),
    defaultValues: classRow
      ? { name: classRow.name, sort_order: classRow.sort_order, is_active: classRow.is_active }
      : { name: "", sort_order: nextOrder, is_active: true },
  })

  async function onSubmit(values: ClassValues) {
    const result = await saveClass(classRow?.id ?? null, values)
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    toast.success(classRow ? `${values.name} updated` : `${values.name} added`)
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{classRow ? `Edit ${classRow.name}` : "Add class"}</DialogTitle>
          <DialogDescription>
            The order number decides where students go at year-end promotion: lower numbers come
            first.
          </DialogDescription>
        </DialogHeader>
        <form id="class-form" onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <FieldGroup className="grid gap-5 sm:grid-cols-3">
            <TextField
              control={form.control}
              name="name"
              label="Class name"
              placeholder="Class 6"
              required
              className="sm:col-span-2"
            />
            <TextField
              control={form.control}
              name="sort_order"
              label="Order"
              type="number"
              required
            />
            <SwitchField
              control={form.control}
              name="is_active"
              label="Active"
              description="Inactive classes are hidden from admission and attendance."
              className="sm:col-span-3"
            />
          </FieldGroup>
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="class-form" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting && <Spinner />}
            {classRow ? "Save changes" : "Add class"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
