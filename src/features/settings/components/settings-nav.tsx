"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { settingsNavigation } from "@/config/navigation"
import { cn } from "@/lib/utils"

export function SettingsNav() {
  const pathname = usePathname()

  return (
    <nav className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
      {settingsNavigation.map((item) => {
        const active = pathname === item.href
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "group flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-card hover:text-foreground lg:shrink",
              active && "bg-card font-semibold text-primary shadow-xs ring-1 ring-foreground/8"
            )}
          >
            <span
              className={cn(
                "flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground transition-colors group-hover:text-foreground",
                active && "bg-primary text-primary-foreground group-hover:text-primary-foreground"
              )}
            >
              <item.icon className="size-4" />
            </span>
            <span className="flex flex-col">
              <span>{item.title}</span>
              <span className="hidden text-xs font-normal text-muted-foreground lg:block">
                {item.description}
              </span>
            </span>
          </Link>
        )
      })}
    </nav>
  )
}
