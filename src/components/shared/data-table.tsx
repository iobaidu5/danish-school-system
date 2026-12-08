"use client"

import {
  createColumnHelper,
  tableFeatures,
  useTable,
  type ColumnDef,
  type RowData,
} from "@tanstack/react-table"
import { ChevronLeftIcon, ChevronRightIcon, InboxIcon, SearchIcon, XIcon } from "lucide-react"
import { useQueryStates } from "nuqs"
import { useEffect, useState, useTransition } from "react"

import { Button } from "@/components/ui/button"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Spinner } from "@/components/ui/spinner"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { listParams, PAGE_SIZE } from "@/lib/search-params"
import { cn } from "@/lib/utils"

/** Sorting, filtering and paging happen in SQL, so the table itself needs no extra features. */
export const dataTableFeatures = tableFeatures({})
export type DataTableFeatures = typeof dataTableFeatures
export type DataTableColumn<T extends RowData> = ColumnDef<DataTableFeatures, T>

/** Column helper typed for DataTable: `const col = columnHelper<Student>()`. */
export function columnHelper<T extends RowData>() {
  return createColumnHelper<DataTableFeatures, T>()
}

type DataTableProps<T extends RowData> = {
  columns: DataTableColumn<T>[]
  data: T[]
  /** Total rows on the server. When given, the table shows paging driven by `?page=`. */
  total?: number
  pageSize?: number
  /** Shows a search box bound to `?q=`. */
  searchPlaceholder?: string
  /** Extra controls next to the search box (filters, export). */
  toolbar?: React.ReactNode
  emptyTitle?: string
  emptyDescription?: string
  getRowId?: (row: T) => string
  onRowClick?: (row: T) => void
}

export function DataTable<T extends RowData>({
  columns,
  data,
  total,
  pageSize = PAGE_SIZE,
  searchPlaceholder,
  toolbar,
  emptyTitle = "Nothing here yet",
  emptyDescription,
  getRowId,
  onRowClick,
}: DataTableProps<T>) {
  const [isPending, startTransition] = useTransition()
  const [{ q, page }, setParams] = useQueryStates(listParams, {
    shallow: false,
    startTransition,
  })

  const table = useTable({
    features: dataTableFeatures,
    columns,
    data,
    getRowId: getRowId ? (row) => getRowId(row) : undefined,
  })

  const pageCount = total === undefined ? 1 : Math.max(1, Math.ceil(total / pageSize))
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1
  const to = total === undefined ? data.length : Math.min(page * pageSize, total)
  const showToolbar = searchPlaceholder !== undefined || toolbar !== undefined

  return (
    <div className="flex flex-col gap-4">
      {showToolbar && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {searchPlaceholder !== undefined && (
            <SearchBox
              value={q}
              placeholder={searchPlaceholder}
              pending={isPending}
              onSearch={(value) => setParams({ q: value || null, page: null })}
            />
          )}
          {toolbar && <div className="flex flex-wrap items-center gap-2 sm:ml-auto">{toolbar}</div>}
        </div>
      )}

      <div
        className={cn(
          "overflow-hidden rounded-xl border bg-card shadow-xs transition-opacity",
          isPending && "opacity-60"
        )}
      >
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((group) => (
              <TableRow key={group.id} className="hover:bg-transparent">
                {group.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder ? null : <table.FlexRender header={header} />}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={columns.length} className="p-0">
                  <Empty className="py-12">
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <InboxIcon />
                      </EmptyMedia>
                      <EmptyTitle>{q ? "No matches" : emptyTitle}</EmptyTitle>
                      {(q || emptyDescription) && (
                        <EmptyDescription>
                          {q ? `Nothing found for "${q}". Try another search.` : emptyDescription}
                        </EmptyDescription>
                      )}
                    </EmptyHeader>
                  </Empty>
                </TableCell>
              </TableRow>
            ) : (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  className={cn(onRowClick && "cursor-pointer")}
                  onClick={onRowClick ? () => onRowClick(row.original) : undefined}
                >
                  {row.getAllCells().map((cell) => (
                    <TableCell key={cell.id}>
                      <table.FlexRender cell={cell} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {total !== undefined && total > 0 && (
        <div className="flex flex-col items-center justify-between gap-3 text-sm sm:flex-row">
          <p className="text-muted-foreground">
            Showing <span className="font-semibold text-foreground tabular-nums">{from}</span>–
            <span className="font-semibold text-foreground tabular-nums">{to}</span> of{" "}
            <span className="font-semibold text-foreground tabular-nums">{total}</span>
          </p>
          {pageCount > 1 && (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1 || isPending}
                onClick={() => setParams({ page: page - 1 === 1 ? null : page - 1 })}
              >
                <ChevronLeftIcon data-icon="inline-start" />
                Previous
              </Button>
              <span className="px-2 font-medium tabular-nums">
                Page {page} of {pageCount}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= pageCount || isPending}
                onClick={() => setParams({ page: page + 1 })}
              >
                Next
                <ChevronRightIcon data-icon="inline-end" />
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

/** Debounced so the server isn't queried on every keystroke. */
function SearchBox({
  value,
  placeholder,
  pending,
  onSearch,
}: {
  value: string
  placeholder: string
  pending: boolean
  onSearch: (value: string) => void
}) {
  const [text, setText] = useState(value)

  useEffect(() => {
    if (text.trim() === value) return
    const id = setTimeout(() => onSearch(text.trim()), 350)
    return () => clearTimeout(id)
  }, [text, value, onSearch])

  return (
    <InputGroup className="sm:max-w-sm">
      <InputGroupAddon>{pending ? <Spinner /> : <SearchIcon />}</InputGroupAddon>
      <InputGroupInput
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
      />
      {text && (
        <InputGroupAddon align="inline-end">
          <button
            type="button"
            className="rounded-sm text-muted-foreground hover:text-foreground"
            onClick={() => setText("")}
            aria-label="Clear search"
          >
            <XIcon className="size-4" />
          </button>
        </InputGroupAddon>
      )}
    </InputGroup>
  )
}
