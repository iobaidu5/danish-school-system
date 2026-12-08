/**
 * Formatting for money, dates and ID numbers. Use these everywhere; never hand-format.
 * "Today" and all timestamps are shown in Pakistan time (Asia/Karachi), whatever the server's zone.
 */

export const TIME_ZONE = "Asia/Karachi"

const pkr = new Intl.NumberFormat("en-PK", {
  style: "currency",
  currency: "PKR",
  maximumFractionDigits: 0,
})

const plainNumber = new Intl.NumberFormat("en-PK", { maximumFractionDigits: 2 })

/** `Rs 12,500`. Accepts numbers or numeric strings (Postgres `numeric` arrives as a string). */
export function formatPKR(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === "") return "—"
  const n = typeof value === "string" ? Number(value) : value
  return Number.isFinite(n) ? pkr.format(n) : "—"
}

export function formatNumber(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === "") return "—"
  const n = typeof value === "string" ? Number(value) : value
  return Number.isFinite(n) ? plainNumber.format(n) : "—"
}

/** Today's date in Pakistan as `yyyy-MM-dd` (the format Postgres `date` columns use). */
export function todayPK(): string {
  return toISODate(new Date())
}

/** Any instant as its Pakistan calendar date, `yyyy-MM-dd`. */
export function toISODate(date: Date): string {
  // en-CA formats as yyyy-MM-dd.
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(date)
}

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/

type DateInput = Date | string | null | undefined

function parts(value: Exclude<DateInput, null | undefined>) {
  // A plain `date` column has no time zone: format its parts as-is so it never shifts a day.
  if (typeof value === "string" && DATE_ONLY.test(value)) {
    const [y, m, d] = value.split("-").map(Number)
    return { y, m, d }
  }
  const date = typeof value === "string" ? new Date(value) : value
  const [y, m, d] = toISODate(date).split("-").map(Number)
  return { y, m, d }
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const pad = (n: number) => String(n).padStart(2, "0")

/** `25/12/2026` */
export function formatDate(value: DateInput): string {
  if (!value) return "—"
  const { y, m, d } = parts(value)
  return `${pad(d)}/${pad(m)}/${y}`
}

/** `25 Dec 2026`, for headings and printed documents. */
export function formatDateLong(value: DateInput): string {
  if (!value) return "—"
  const { y, m, d } = parts(value)
  return `${d} ${MONTHS[m - 1]} ${y}`
}

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]

/** `Tuesday, 8 Dec 2026` */
export function formatDateFull(value: DateInput): string {
  if (!value) return "—"
  const { y, m, d } = parts(value)
  return `${WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]}, ${d} ${MONTHS[m - 1]} ${y}`
}

/** `Dec 2026` */
export function formatMonth(value: DateInput): string {
  if (!value) return "—"
  const { y, m } = parts(value)
  return `${MONTHS[m - 1]} ${y}`
}

/** `25/12/2026, 2:30 pm` in Pakistan time. */
export function formatDateTime(value: DateInput): string {
  if (!value) return "—"
  const date = typeof value === "string" ? new Date(value) : value
  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date)
  return `${formatDate(date)}, ${time}`
}

export const CNIC_PATTERN = /^\d{5}-\d{7}-\d$/

/** Adds the dashes to a 13-digit CNIC / B-Form number: `12345-1234567-1`. */
export function formatCNIC(value: string | null | undefined): string {
  if (!value) return "—"
  const digits = value.replace(/\D/g, "")
  if (digits.length !== 13) return value
  return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12)}`
}

/** Formats CNIC digits progressively while typing (for input masks). */
export function maskCNIC(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 13)
  if (digits.length <= 5) return digits
  if (digits.length <= 12) return `${digits.slice(0, 5)}-${digits.slice(5)}`
  return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12)}`
}

/** Initials for avatars: "Muhammad Yousaf" -> "MY". */
export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("")
}
