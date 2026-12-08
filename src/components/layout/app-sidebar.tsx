"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { NavUser, type NavUserProps } from "@/components/layout/nav-user"
import { SchoolLogo } from "@/components/shared/school-logo"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
} from "@/components/ui/sidebar"
import { navigation, siteConfig } from "@/config/navigation"

export function AppSidebar({ user }: { user: NavUserProps["user"] }) {
  const pathname = usePathname()

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="py-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              className="h-14 group-data-[collapsible=icon]:h-8! hover:bg-transparent active:bg-transparent"
              render={<Link href="/dashboard" />}
            >
              <SchoolLogo size={40} className="size-11 group-data-[collapsible=icon]:size-8" />
              <div className="grid flex-1 text-left leading-tight">
                <span className="truncate font-heading text-[0.95rem] font-extrabold tracking-tight">
                  {siteConfig.name}
                </span>
                <span className="truncate text-xs font-medium text-sidebar-highlight">
                  {siteConfig.tagline}
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarSeparator className="mx-0" />

      <SidebarContent className="py-2">
        {navigation.map((group) => (
          <SidebarGroup key={group.label} className="py-1">
            <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
            <SidebarMenu className="gap-0.5">
              {group.items.map((item) => {
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`)
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      isActive={active}
                      tooltip={item.title}
                      className="font-medium text-sidebar-foreground/85 data-active:bg-sidebar-primary data-active:font-semibold data-active:text-sidebar-primary-foreground data-active:shadow-md data-active:shadow-black/20 [&_svg]:opacity-80 data-active:[&_svg]:opacity-100"
                      render={<Link href={item.href} />}
                    >
                      <item.icon />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarSeparator className="mx-0" />
      <SidebarFooter className="py-3">
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
