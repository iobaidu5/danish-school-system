import { CalendarCheckIcon, GraduationCapIcon, SchoolIcon, UsersIcon } from "lucide-react"
import type { Metadata } from "next"

import { PageHeader } from "@/components/layout/page-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { requireUser } from "@/lib/session"

export const metadata: Metadata = { title: "Dashboard" }

// Placeholder values until the Supabase tables exist.
const stats = [
  { title: "Active students", value: "—", icon: GraduationCapIcon },
  { title: "Teachers", value: "—", icon: UsersIcon },
  { title: "Classes this year", value: "—", icon: SchoolIcon },
  { title: "Attendance today", value: "—", icon: CalendarCheckIcon },
]

export default async function DashboardPage() {
  const user = await requireUser()

  return (
    <>
      <PageHeader
        title={`Welcome back, ${user.name.split(" ")[0]}`}
        description="Here's what's happening at the school today."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardDescription>{stat.title}</CardDescription>
              <stat.icon className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-semibold tabular-nums">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="flex-1">
        <CardHeader>
          <CardTitle>Recent activity</CardTitle>
          <CardDescription>
            Admissions, payments and announcements will appear here.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <CalendarCheckIcon />
              </EmptyMedia>
              <EmptyTitle>No activity yet</EmptyTitle>
              <EmptyDescription>Start by adding classes, teachers and students.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        </CardContent>
      </Card>
    </>
  )
}
