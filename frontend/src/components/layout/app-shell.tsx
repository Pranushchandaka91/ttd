import type { CSSProperties, ReactNode } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import type { Role } from '@/api/types'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider,
  SidebarTrigger, useSidebar,
} from '@/components/ui/sidebar'
import { BrandMark } from '@/components/app/brand-mark'
import { cn } from '@/lib/utils'
import { NAV, ROLE_LABEL, type NavItem } from './nav'
import { PendingCount } from './pending-count'

/** Initials from the letters of the name only, so "PA (demo)" gives PA and "Asha Rao" gives AR. */
function initials(name: string, fallback: string) {
  const words = name.replace(/\(.*?\)/g, ' ').split(/[^A-Za-z]+/).filter(Boolean)
  if (words.length === 0) return fallback
  return (words.length === 1 ? words[0].slice(0, 2) : words[0][0] + words[1][0]).toUpperCase()
}

// 44px rows on a phone, a compact 36px on a desktop.
const ROW = 'h-11 md:h-9'

function NavRow({ item, active }: { item: NavItem; active: boolean }) {
  const { setOpenMobile } = useSidebar()
  const Icon = item.icon
  return (
    <SidebarMenuItem>
      <SidebarMenuButton className={ROW} isActive={active} onClick={() => setOpenMobile(false)} render={<NavLink to={item.to} />}>
        <Icon />
        <span>{item.label}</span>
      </SidebarMenuButton>
      {item.pending && <PendingCount />}
    </SidebarMenuItem>
  )
}

/**
 * One shell for both roles: side navigation in groups, content up to 1152px. On a phone the navigation
 * slides in from a menu button, so the PA and the politician see the same layout at any width.
 */
export function AppShell({ role, name, onSignOut, children }: { role: Role; name: string; onSignOut: () => void; children: ReactNode }) {
  const { pathname } = useLocation()
  const items = NAV[role]
  const groups = [...new Set(items.map((n) => n.group))]
  // Forms and search read best in a narrow column; the table screens need the room.
  const wide = items.find((n) => pathname.startsWith(n.to))?.wide
  const fallback = role === 'pa' ? 'PA' : 'PO'
  return (
    <SidebarProvider style={{ '--sidebar-width': '16.25rem' } as CSSProperties}>
      <Sidebar className="border-r">
        <SidebarHeader className="h-14 justify-center border-b px-5 py-0"><BrandMark /></SidebarHeader>
        <SidebarContent>
          <nav aria-label="Main" className="flex flex-col gap-1 px-1 pt-3">
            {groups.map((group) => (
              <SidebarGroup key={group}>
                <SidebarGroupLabel>{group}</SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {items.filter((n) => n.group === group).map((item) => (
                      <NavRow key={item.to} item={item} active={pathname.startsWith(item.to)} />
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            ))}
          </nav>
        </SidebarContent>
        <SidebarFooter className="border-t p-3">
          <div className="flex items-center gap-2.5 rounded-xl p-1">
            <Avatar className="size-9"><AvatarFallback className="bg-teal-soft text-xs font-medium text-teal-strong">{initials(name, fallback)}</AvatarFallback></Avatar>
            <div className="flex min-w-0 flex-1 flex-col leading-tight">
              <span className="truncate text-sm font-medium">{name || ROLE_LABEL[role]}</span>
              <span className="truncate text-xs text-muted-foreground">{ROLE_LABEL[role]}</span>
            </div>
            <Button variant="ghost" size="icon" className="size-11 shrink-0 text-muted-foreground hover:text-foreground md:size-9" aria-label="Sign out" title="Sign out" onClick={onSignOut}>
              <LogOut aria-hidden />
            </Button>
          </div>
        </SidebarFooter>
      </Sidebar>
      {/* min-w-0: without it a wide table stretches the whole page instead of scrolling inside its own card. */}
      <SidebarInset className="min-w-0 bg-background">
        <header className="sticky top-0 z-10 flex h-14 items-center gap-1 border-b bg-background px-2 md:hidden">
          <SidebarTrigger className="size-11" />
          <BrandMark />
        </header>
        <div className={cn('mx-auto flex w-full flex-col gap-8 px-4 py-6 md:px-10 md:py-9', wide ? 'max-w-6xl' : 'max-w-[900px]')}>{children}</div>
      </SidebarInset>
    </SidebarProvider>
  )
}
