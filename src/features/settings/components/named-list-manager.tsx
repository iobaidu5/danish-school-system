"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { PencilIcon, PlusIcon, Trash2Icon } from "lucide-react"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { columnHelper, DataTable, type DataTableColumn } from "@/components/shared/data-table"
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
import { Spinner } from "@/components/ui/spinner"
import { subjectSchema, type SubjectValues } from "@/features/settings/schema"

type Result = { ok: true } | { ok: false; error: string }

export type NamedItem = { id: string; name: string; code?: string | null; is_active: boolean }

/** List + add/edit dialog for simple lookups (subjects, departments). */
export function NamedListManager({
  items,
  canEdit,
  noun,
  title,
  description,
  withCode = false,
  deleteHint,
  onSave,
  onDelete,
}: {
  items: NamedItem[]
  canEdit: boolean
  /** Singular, lower case: "subject". */
  noun: string
  title: string
  description: string
  withCode?: boolean
  deleteHint: string
  onSave: (id: string | null, values: SubjectValues) => Promise<Result>
  onDelete: (id: string) => Promise<Result>
}) {
  const [editing, setEditing] = useState<NamedItem | "new" | null>(null)
  const col = columnHelper<NamedItem>()
  const activeCount = items.filter((i) => i.is_active).length

  const columns: DataTableColumn<NamedItem>[] = [
    col.accessor("name", {
      header: "Name",
      cell: (info) => <span className="font-semibold">{info.getValue()}</span>,
    }),
    ...(withCode
      ? [
          col.accessor("code", {
            header: "Code",
            cell: (info) =>
              info.getValue() ? (
                <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs font-semibold">
                  {info.getValue()}
                </code>
              ) : (
                <span className="text-muted-foreground">—</span>
              ),
          }),
        ]
      : []),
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
              description={deleteHint}
              successMessage={`${row.original.name} deleted`}
              onConfirm={() => onDelete(row.original.id)}
            />
          </div>
        ) : null,
    }),
  ] as DataTableColumn<NamedItem>[]

  return (
    <>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold">{title}</h2>
          <p className="text-sm text-muted-foreground">
            {description} <span className="font-semibold text-foreground">{activeCount}</span>{" "}
            active.
          </p>
        </div>
        {canEdit && (
          <Button onClick={() => setEditing("new")}>
            <PlusIcon data-icon="inline-start" />
            Add {noun}
          </Button>
        )}
      </div>

      <DataTable
        columns={columns}
        data={items}
        getRowId={(i) => i.id}
        emptyTitle={`No ${noun}s yet`}
      />

      <ItemDialog
        key={editing === "new" ? "new" : (editing?.id ?? "closed")}
        item={editing === "new" ? null : editing}
        open={editing !== null}
        noun={noun}
        withCode={withCode}
        onSave={onSave}
        onClose={() => setEditing(null)}
      />
    </>
  )
}

function ItemDialog({
  item,
  open,
  noun,
  withCode,
  onSave,
  onClose,
}: {
  item: NamedItem | null
  open: boolean
  noun: string
  withCode: boolean
  onSave: (id: string | null, values: SubjectValues) => Promise<Result>
  onClose: () => void
}) {
  const form = useForm<SubjectValues>({
    resolver: zodResolver(subjectSchema),
    defaultValues: {
      name: item?.name ?? "",
      code: item?.code ?? "",
      is_active: item?.is_active ?? true,
    },
  })

  async function onSubmit(values: SubjectValues) {
    const result = await onSave(item?.id ?? null, values)
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    toast.success(item ? `${values.name} updated` : `${values.name} added`)
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{item ? `Edit ${item.name}` : `Add ${noun}`}</DialogTitle>
          <DialogDescription>
            Inactive {noun}s stay on old records but can&apos;t be picked for new ones.
          </DialogDescription>
        </DialogHeader>
        <form id="named-item-form" onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <FieldGroup className="grid gap-5 sm:grid-cols-3">
            <TextField
              control={form.control}
              name="name"
              label="Name"
              required
              className={withCode ? "sm:col-span-2" : "sm:col-span-3"}
            />
            {withCode && (
              <TextField control={form.control} name="code" label="Code" placeholder="ENG" />
            )}
            <SwitchField
              control={form.control}
              name="is_active"
              label="Active"
              className="sm:col-span-3"
            />
          </FieldGroup>
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="named-item-form" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting && <Spinner />}
            {item ? "Save changes" : `Add ${noun}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
