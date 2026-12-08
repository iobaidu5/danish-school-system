import {
  ArrowRightIcon,
  BookOpenIcon,
  BriefcaseIcon,
  CalendarDaysIcon,
  CheckCircle2Icon,
  CircleDashedIcon,
  GraduationCapIcon,
  LayersIcon,
  SchoolIcon,
  type LucideIcon,
} from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"

import { SchoolLogo } from "@/components/shared/school-logo"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { navItems } from "@/config/navigation"
import {
  getCurrentAcademicYear,
  getSchoolSettings,
  getSettingsCounts,
} from "@/features/settings/queries"
import { formatDateLong } from "@/lib/format"
import { requireUser } from "@/lib/session"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Dashboard" }

function greeting() {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", { hour: "numeric", timeZone: "Asia/Karachi" }).format(
      new Date()
    )
  )
  if (hour < 12) return "Good morning"
  if (hour < 17) return "Good afternoon"
  return "Good evening"
}

export default async function DashboardPage() {
  const [user, settings, year, counts] = await Promise.all([
    requireUser(),
    getSchoolSettings(),
    getCurrentAcademicYear(),
    getSettingsCounts(),
  ])

  const stats: { title: string; value: string; hint: string; icon: LucideIcon; tone: string }[] = [
    {
      title: "Current session",
      value: year?.name ?? "Not set",
      hint: year
        ? `${formatDateLong(year.start_date)} – ${formatDateLong(year.end_date)}`
        : "Add one in Settings",
      icon: CalendarDaysIcon,
      tone: "bg-primary text-primary-foreground",
    },
    {
      title: "Classes",
      value: String(counts.classes),
      hint: `${counts.sections} sections in total`,
      icon: SchoolIcon,
      tone: "bg-success text-success-foreground",
    },
    {
      title: "Subjects",
      value: String(counts.subjects),
      hint: "As printed on the DMC",
      icon: BookOpenIcon,
      tone: "bg-info text-info-foreground",
    },
    {
      title: "Departments",
      value: String(counts.departments),
      hint: "For grouping staff",
      icon: LayersIcon,
      tone: "bg-chart-5 text-white",
    },
  ]

  const checklist = [
    { label: "School profile and logo", done: Boolean(settings?.name), href: "/settings" },
    { label: "Current academic year", done: Boolean(year), href: "/settings/academic-years" },
    { label: "Classes and sections", done: counts.sections > 0, href: "/settings/classes" },
    { label: "Subjects", done: counts.subjects > 0, href: "/settings/subjects" },
    { label: "Office user accounts", done: false, href: "/users" },
    { label: "Import students and staff from Excel", done: false, href: "/import" },
  ]
  const doneCount = checklist.filter((c) => c.done).length

  const upcoming = navItems.filter((item) => item.week === 1 && item.milestone !== "M0")

  return (
    <>
      {/* Welcome banner */}
      <section className="relative overflow-hidden rounded-2xl bg-sidebar px-6 py-7 text-sidebar-foreground shadow-lg md:px-8">
        <div className="pointer-events-none absolute -top-24 -right-20 size-80 rounded-full bg-sidebar-primary/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 left-1/3 size-72 rounded-full bg-info/20 blur-3xl" />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-5">
            <SchoolLogo size={72} className="hidden size-20 sm:flex" priority />
            <div>
              <p className="text-sm font-semibold text-sidebar-highlight">{greeting()},</p>
              <h1 className="text-2xl font-extrabold text-white md:text-3xl">
                {user.name.split(" ")[0]}
              </h1>
              <p className="mt-1 text-sm text-sidebar-foreground/75">
                {settings?.name ?? "Danish School System KPK"} · {settings?.city ?? "Mingora, Swat"}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              size="lg"
              className="bg-sidebar-primary text-sidebar-primary-foreground shadow-black/20 hover:bg-sidebar-primary/90"
              nativeButton={false}
              render={<Link href="/students" />}
            >
              <GraduationCapIcon data-icon="inline-start" />
              Students
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-white/20 bg-white/10 text-white shadow-none hover:bg-white/20 hover:text-white dark:bg-white/10"
              nativeButton={false}
              render={<Link href="/settings" />}
            >
              Settings
            </Button>
          </div>
        </div>
      </section>

      {/* Key numbers */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardContent className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                <p className="mt-1.5 font-heading text-3xl font-extrabold tracking-tight tabular-nums">
                  {stat.value}
                </p>
                <p className="mt-1 truncate text-xs text-muted-foreground">{stat.hint}</p>
              </div>
              <div
                className={cn(
                  "flex size-11 shrink-0 items-center justify-center rounded-xl shadow-sm",
                  stat.tone
                )}
              >
                <stat.icon className="size-5" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Setup checklist */}
        <Card className="lg:col-span-3">
          <CardHeader className="border-b">
            <CardTitle>Getting set up</CardTitle>
            <CardDescription>
              {doneCount} of {checklist.length} steps done before the office starts using the
              system.
            </CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            <div className="mx-5 mb-3 h-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-success transition-all"
                style={{ width: `${(doneCount / checklist.length) * 100}%` }}
              />
            </div>
            <ul className="divide-y">
              {checklist.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="group flex items-center gap-3 px-5 py-3 text-sm transition-colors hover:bg-muted/60"
                  >
                    {item.done ? (
                      <CheckCircle2Icon className="size-5 shrink-0 text-success" />
                    ) : (
                      <CircleDashedIcon className="size-5 shrink-0 text-muted-foreground" />
                    )}
                    <span
                      className={cn(
                        "flex-1 font-medium",
                        item.done && "text-muted-foreground line-through decoration-1"
                      )}
                    >
                      {item.label}
                    </span>
                    <ArrowRightIcon className="size-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Coming this week */}
        <Card className="lg:col-span-2">
          <CardHeader className="border-b">
            <CardTitle>Coming this week</CardTitle>
            <CardDescription>Modules in the Week 1 release (demo Sat 12 Dec).</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {upcoming.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 rounded-lg border p-3 transition-colors hover:border-primary/30 hover:bg-primary/5"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <item.icon className="size-4.5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">{item.title}</span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {item.description}
                  </span>
                </span>
                <Badge variant="outline">{item.milestone}</Badge>
              </Link>
            ))}
            <div className="flex items-center gap-2 rounded-lg bg-muted/60 p-3 text-xs text-muted-foreground">
              <BriefcaseIcon className="size-4 shrink-0" />
              Attendance, fees and expenses follow in Week 2.
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
