import { ClipboardCheck, FilePlus2, History, ListChecks, Printer, ScrollText, Search, Settings, Star, type LucideIcon } from 'lucide-react'
import type { Role } from '@/api/types'

export type NavItem = {
  to: string
  label: string
  icon: LucideIcon
  group: string
  /** Table screens use the wider content column. */
  wide?: boolean
  /** Shows how many requests are waiting for a decision. */
  pending?: boolean
}

/**
 * Navigation is a convenience, not a permission. The server refuses the PA on every politician-only
 * endpoint; this list just keeps the PA from seeing links that would only lead to a refusal.
 * The politician can do everything the PA can, plus decide requests, so the two lists share screens.
 */
export const NAV: Record<Role, NavItem[]> = {
  pa: [
    { to: '/pa/new', label: 'New request', icon: FilePlus2, group: 'Requests' },
    { to: '/pa/search', label: 'Search', icon: Search, group: 'Requests' },
    { to: '/pa/lists', label: 'Lists', icon: ListChecks, group: 'Records', wide: true },
    { to: '/pa/approved', label: 'Approved', icon: Printer, group: 'Records', wide: true },
    { to: '/pa/history', label: 'History', icon: History, group: 'Records', wide: true },
    { to: '/pa/priority', label: 'Priority list', icon: Star, group: 'Records' },
  ],
  politician: [
    { to: '/queue', label: 'Approvals', icon: ClipboardCheck, group: 'Requests', wide: true, pending: true },
    { to: '/new', label: 'New request', icon: FilePlus2, group: 'Requests' },
    { to: '/search', label: 'Search', icon: Search, group: 'Requests' },
    { to: '/lists', label: 'Lists', icon: ListChecks, group: 'Records', wide: true },
    { to: '/approved', label: 'Approved', icon: Printer, group: 'Records', wide: true },
    { to: '/history', label: 'History', icon: History, group: 'Records', wide: true },
    { to: '/priority', label: 'Priority list', icon: Star, group: 'Records' },
    { to: '/settings', label: 'Settings', icon: Settings, group: 'Office' },
    { to: '/audit', label: 'Audit log', icon: ScrollText, group: 'Office', wide: true },
  ],
}

export const ROLE_LABEL: Record<Role, string> = { pa: 'Personal assistant', politician: 'Politician' }
