import {
  BookOpenIcon,
  CalendarCheckIcon,
  CalendarClockIcon,
  ClipboardListIcon,
  GraduationCapIcon,
  LayoutDashboardIcon,
  MegaphoneIcon,
  SchoolIcon,
  SettingsIcon,
  UsersIcon,
  WalletIcon,
  type LucideIcon,
} from "lucide-react"

export type NavItem = {
  title: string
  href: string
  icon: LucideIcon
  description: string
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
        description: "Key numbers and recent activity across the school.",
      },
    ],
  },
  {
    label: "People",
    items: [
      {
        title: "Students",
        href: "/students",
        icon: GraduationCapIcon,
        description: "Admissions, profiles, guardians and enrolment status.",
      },
      {
        title: "Teachers",
        href: "/teachers",
        icon: UsersIcon,
        description: "Teaching staff, qualifications and assignments.",
      },
    ],
  },
  {
    label: "Academics",
    items: [
      {
        title: "Classes",
        href: "/classes",
        icon: SchoolIcon,
        description: "Classes and sections for the current academic year.",
      },
      {
        title: "Subjects",
        href: "/subjects",
        icon: BookOpenIcon,
        description: "Subjects offered and which classes take them.",
      },
      {
        title: "Timetable",
        href: "/timetable",
        icon: CalendarClockIcon,
        description: "Weekly lesson schedule per class and teacher.",
      },
      {
        title: "Attendance",
        href: "/attendance",
        icon: CalendarCheckIcon,
        description: "Daily student attendance records.",
      },
      {
        title: "Exams & Results",
        href: "/exams",
        icon: ClipboardListIcon,
        description: "Exams, marks and report cards.",
      },
    ],
  },
  {
    label: "Administration",
    items: [
      {
        title: "Fees",
        href: "/fees",
        icon: WalletIcon,
        description: "Invoices, payments and outstanding balances.",
      },
      {
        title: "Announcements",
        href: "/announcements",
        icon: MegaphoneIcon,
        description: "Notices for staff, students and parents.",
      },
      {
        title: "Settings",
        href: "/settings",
        icon: SettingsIcon,
        description: "School profile, academic years and user accounts.",
      },
    ],
  },
]

export const navItems = navigation.flatMap((group) => group.items)
