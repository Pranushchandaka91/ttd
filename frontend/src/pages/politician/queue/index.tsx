import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { requests } from '@/api/endpoints'
import { CATEGORY_LABEL, type LorRequest } from '@/api/types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { ErrorBanner } from '@/components/app/error-banner'
import { PageHeader } from '@/components/app/page-header'
import { QuotaCounter } from '@/components/app/quota-counter'
import { DecisionDialog } from './decision-dialog'
import { RequestCard } from './request-card'
import type { DecisionKind } from './use-decision'

export default function QueuePage() {
  // Refreshes when the phone's browser comes back to the foreground, and after every decision.
  const queue = useQuery({ queryKey: ['queue'], queryFn: requests.queue, refetchOnWindowFocus: 'always', refetchOnReconnect: true })
  const [open, setOpen] = useState<{ request: LorRequest; kind: DecisionKind } | null>(null)

  if (queue.isPending) {
    return (
      <div className="flex flex-col gap-6" role="status" aria-label="Loading requests">
        <div className="flex flex-col gap-2 border-b pb-5"><Skeleton className="h-7 w-40" /><Skeleton className="h-4 w-64" /></div>
        <Skeleton className="h-56 w-full rounded-xl" />
        <Skeleton className="h-40 w-full rounded-xl" />
      </div>
    )
  }
  // Only when there is nothing to show. A failed refresh keeps the list (and any open dialog) on screen.
  if (!queue.data) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title="Approvals" />
        <div className="flex flex-col gap-3">
          <ErrorBanner error={queue.error} />
          <Button variant="outline" className="h-11 w-fit" onClick={() => queue.refetch()}>Try again</Button>
        </div>
      </div>
    )
  }

  const groups = queue.data.groups
  const waiting = groups.reduce((n, g) => n + g.requests.length, 0)
  // The server returns every category, empty or not, so count only the ones that have someone waiting.
  const busy = groups.filter((g) => g.requests.length > 0).length
  const summary = waiting === 0
    ? 'No one is waiting for a decision.'
    : `${waiting} ${waiting === 1 ? 'person is' : 'people are'} waiting for a decision across ${busy} ${busy === 1 ? 'category' : 'categories'}.`

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Approvals" description={summary} />
      {queue.isError && (
        <div className="flex flex-col gap-3">
          <ErrorBanner error={queue.error} />
          <Button variant="outline" className="h-11 w-fit" onClick={() => queue.refetch()}>Try again</Button>
        </div>
      )}
      {groups.map((g) => (
        <section key={g.category} aria-labelledby={`g-${g.category}`}>
          <Card className="gap-0 overflow-hidden py-0">
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b bg-muted/40 px-4 py-3">
              <div className="flex items-center gap-2.5">
                <h2 id={`g-${g.category}`} className="text-section font-medium">{CATEGORY_LABEL[g.category]}</h2>
                {g.requests.length > 0 && <Badge variant="muted" className="data h-5 px-2 text-[11px]">{g.requests.length} waiting</Badge>}
              </div>
              <QuotaCounter quota={g.quota} />
            </div>
            {g.requests.length === 0 ? (
              <p className="px-4 py-6 text-center text-sm text-muted-foreground">
                Nothing waiting. New {CATEGORY_LABEL[g.category]} requests will appear here.
              </p>
            ) : (
              <div className="flex flex-col">
                {g.requests.map((r) => <RequestCard key={r.id} request={r} quota={g.quota} onDecide={(kind) => setOpen({ request: r, kind })} />)}
              </div>
            )}
          </Card>
        </section>
      ))}
      {open && <DecisionDialog request={open.request} kind={open.kind} onClose={() => setOpen(null)} />}
    </div>
  )
}
