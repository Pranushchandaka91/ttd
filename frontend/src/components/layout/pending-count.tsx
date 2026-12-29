import { useQuery } from '@tanstack/react-query'
import { requests } from '@/api/endpoints'
import { SidebarMenuBadge } from '@/components/ui/sidebar'

/** How many requests are waiting for the politician. Shares the queue's cache, so it costs no extra call. */
export function PendingCount() {
  const count = useQuery({
    queryKey: ['queue'],
    queryFn: requests.queue,
    select: (q) => q.groups.reduce((n, g) => n + g.requests.length, 0),
  })
  if (!count.data) return null
  // aria-label is ignored on a plain div, so the spoken text is real (visually hidden) text instead.
  return (
    <SidebarMenuBadge className="data">
      <span aria-hidden>{count.data}</span>
      <span className="sr-only">{count.data} waiting</span>
    </SidebarMenuBadge>
  )
}
