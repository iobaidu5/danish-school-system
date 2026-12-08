import {
  BarChart3Icon,
  BookOpenIcon,
  BriefcaseIcon,
  BusIcon,
  CalendarCheckIcon,
  CalendarDaysIcon,
  ClipboardCheckIcon,
  ClipboardListIcon,
  FileSpreadsheetIcon,
  GraduationCapIcon,
  LandmarkIcon,
  LayoutDashboardIcon,
  ReceiptIcon,
  SchoolIcon,
  SettingsIcon,
  ShieldCheckIcon,
  UsersIcon,
  UsersRoundIcon,
  WalletIcon,
  WalletMinimalIcon,
  type LucideIcon,
} from "lucide-react"

/** Permission module keys (PLAN.md §3). RLS uses the same keys in has_permission(). */
export type ModuleKey =
  | "dashboard"
  | "students"
  | "guardians"
  | "student_attendance"
  | "fees"
  | "staff"
  | "staff_attendance"
  | "payroll"
  | "transport"
  | "expenses"
  | "finance"
  | "exams"
  | "reports"
  | "users"
  | "settings"
  | "import"

export type NavItem = {
  title: string
  href: string
  icon: LucideIcon
  description: string
  module: ModuleKey
  /** Build milestone and demo week (PLAN.md §0), shown on pages that aren't built yet. */
  milestone: string
  week: 1 | 2 | 3
}

export type NavGroup = {
  label: string
  items: NavItem[]
}

export const siteConfig = {
  name: "Danish School System KPK",
  shortName: "DSS",
  tagline: "Knowledge for Wisdom",
  location: "Mingora, Swat",
  logo: "/brand/logo.png",
  description: "School management system for students, staff, attendance, fees and finance.",
}

export const navigation: NavGroup[] = [
  {
    label: "Overview",
    items: [
      {
        title: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboardIcon,
        description: "Key numbers for students, staff, attendance and fees.",
        module: "dashboard",
        milestone: "M14",
        week: 3,
      },
    ],
  },
  {
    label: "Students",
    items: [
      {
        title: "Students",
        href: "/students",
        icon: GraduationCapIcon,
        description: "Admissions, profiles, classes and students who have left.",
        module: "students",
        milestone: "M2",
        week: 1,
      },
      {
        title: "Guardians",
        href: "/guardians",
        icon: UsersRoundIcon,
        description: "Parents and guardians, siblings and emergency contacts.",
        module: "guardians",
        milestone: "M3",
        week: 1,
      },
      {
        title: "Attendance",
        href: "/attendance",
        icon: CalendarCheckIcon,
        description: "Daily class attendance, holidays and attendance reports.",
        module: "student_attendance",
        milestone: "M6",
        week: 2,
      },
      {
        title: "Fees",
        href: "/fees",
        icon: WalletIcon,
        description: "Fee invoices, payments, receipts and dues.",
        module: "fees",
        milestone: "M8",
        week: 2,
      },
      {
        title: "Exams & DMC",
        href: "/exams",
        icon: ClipboardListIcon,
        description: "Marks entry, results and printed Detailed Marks Certificates.",
        module: "exams",
        milestone: "M13",
        week: 3,
      },
    ],
  },
  {
    label: "Staff",
    items: [
      {
        title: "Staff",
        href: "/staff",
        icon: BriefcaseIcon,
        description: "Teaching and non-teaching staff records.",
        module: "staff",
        milestone: "M4",
        week: 1,
      },
      {
        title: "Staff Attendance",
        href: "/staff-attendance",
        icon: ClipboardCheckIcon,
        description: "Daily staff attendance, leave and leave balances.",
        module: "staff_attendance",
        milestone: "M7",
        week: 2,
      },
      {
        title: "Payroll",
        href: "/payroll",
        icon: LandmarkIcon,
        description: "Salary structures, advances, monthly payroll and payslips.",
        module: "payroll",
        milestone: "M10",
        week: 3,
      },
    ],
  },
  {
    label: "Operations",
    items: [
      {
        title: "Transport",
        href: "/transport",
        icon: BusIcon,
        description: "Vehicles, drivers, routes and students using transport.",
        module: "transport",
        milestone: "M11",
        week: 3,
      },
    ],
  },
  {
    label: "Finance",
    items: [
      {
        title: "Expenses",
        href: "/expenses",
        icon: ReceiptIcon,
        description: "Day-to-day spending by category.",
        module: "expenses",
        milestone: "M9",
        week: 2,
      },
      {
        title: "Income & Finance",
        href: "/finance",
        icon: WalletMinimalIcon,
        description: "Other income and the monthly income vs expenses summary.",
        module: "finance",
        milestone: "M12",
        week: 3,
      },
      {
        title: "Reports",
        href: "/reports",
        icon: BarChart3Icon,
        description: "Printable and exportable reports for every module.",
        module: "reports",
        milestone: "M14",
        week: 3,
      },
    ],
  },
  {
    label: "Admin",
    items: [
      {
        title: "Users & Permissions",
        href: "/users",
        icon: ShieldCheckIcon,
        description: "Office accounts, roles and what each role can see and change.",
        module: "users",
        milestone: "M1",
        week: 1,
      },
      {
        title: "Data Import",
        href: "/import",
        icon: FileSpreadsheetIcon,
        description: "Import student and staff lists from Excel.",
        module: "import",
        milestone: "M5",
        week: 2,
      },
      {
        title: "Settings",
        href: "/settings",
        icon: SettingsIcon,
        description: "School profile, academic years, classes, subjects and departments.",
        module: "settings",
        milestone: "M0",
        week: 1,
      },
    ],
  },
]

export const navItems = navigation.flatMap((group) => group.items)

export function findNavItem(pathname: string) {
  return navItems.find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))
}

export type SettingsNavItem = {
  title: string
  href: string
  icon: LucideIcon
  description: string
}

/** Settings sub-pages. Later modules add their own lookups here (fee heads, leave types…). */
export const settingsNavigation: SettingsNavItem[] = [
  {
    title: "School profile",
    href: "/settings",
    icon: SchoolIcon,
    description: "Name, address, phones and logo printed on documents.",
  },
  {
    title: "Academic years",
    href: "/settings/academic-years",
    icon: CalendarDaysIcon,
    description: "Sessions and which one is current.",
  },
  {
    title: "Classes & sections",
    href: "/settings/classes",
    icon: UsersIcon,
    description: "Class list in promotion order, with sections.",
  },
  {
    title: "Subjects",
    href: "/settings/subjects",
    icon: BookOpenIcon,
    description: "Subjects taught and printed on the DMC.",
  },
  {
    title: "Departments",
    href: "/settings/departments",
    icon: BriefcaseIcon,
    description: "Staff departments.",
  },
]
