import { useQuery } from '@tanstack/react-query'
import { Star } from 'lucide-react'
import { priority } from '@/api/endpoints'
import { CATEGORY_LABEL } from '@/api/types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { EmptyState } from '@/components/app/empty-state'
import { ErrorBanner } from '@/components/app/error-banner'
import { MaskedAadhaar } from '@/components/app/masked-aadhaar'
import { PageHeader } from '@/components/app/page-header'
import { formatDate } from '@/lib/format'
import { NewDateDialog } from './new-date-dialog'
import { RemoveEntryDialog } from './remove-entry-dialog'

/**
 * Requests carried over because a week's quota ran out, in the order they arrived. Both roles read it.
 * `manage` (politician) can remove an entry; `confirmDates` (PA) can set a new darshan date on one whose date has passed.
 */
export default function PriorityPage({ manage = false, confirmDates = false }: { manage?: boolean; confirmDates?: boolean }) {
  const list = useQuery({ queryKey: ['priority'], queryFn: priority.list })

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Priority list"
        description="Requests that could not be approved in their week because the quota ran out. They come first next week, in the order they arrived."
      />
      <ErrorBanner error={list.error} />
      {list.isPending && <div role="status" aria-label="Loading priority list" className="flex flex-col gap-2"><Skeleton className="h-9" /><Skeleton className="h-9" /><Skeleton className="h-9" /></div>}
      {!list.isPending && !list.data && <Button variant="outline" className="h-11 self-start" onClick={() => list.refetch()}>Try again</Button>}

      {list.data && list.data.length === 0 && (
        <EmptyState icon={Star} title="No one on the priority list" description="People appear here when a week ends with requests still waiting." />
      )}

      {list.data && list.data.length > 0 && (
        <Card className="py-0">
          <Table aria-label="Priority list">
            <TableHeader>
              <TableRow>
                <TableHead>Order</TableHead><TableHead>Name</TableHead><TableHead className="max-md:hidden">Aadhaar</TableHead><TableHead className="max-md:hidden">Category</TableHead>
                <TableHead className="max-md:hidden">Darshan date</TableHead><TableHead className="max-md:hidden">Requested on</TableHead>
                {(manage || confirmDates) && <TableHead><span className="sr-only">Actions</span></TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {list.data.map((r, i) => (
                <TableRow key={r.id}>
                  <TableCell className="data">{i + 1}</TableCell>
                  <TableCell className="font-medium whitespace-normal">
                    {r.personName}
                    {r.needsNewDate && <Badge variant="notice" className="mt-1 flex w-fit md:ml-2 md:mt-0 md:inline-flex">{confirmDates ? 'Needs a new date' : 'Waiting for a new date'}</Badge>}
                    {/* On a phone the other columns are hidden, so the essentials sit under the name and Remove stays on screen. */}
                    <span className="mt-1 flex flex-col text-sm font-normal text-muted-foreground md:hidden">
                      <span>{CATEGORY_LABEL[r.category]}, <MaskedAadhaar value={r.aadhaarMasked} /></span>
                      <span>Darshan {formatDate(r.darshanDate)}</span>
                      <span>Requested {formatDate(r.enteredAt)}</span>
                    </span>
                  </TableCell>
                  <TableCell className="max-md:hidden"><MaskedAadhaar value={r.aadhaarMasked} /></TableCell>
                  <TableCell className="max-md:hidden">{CATEGORY_LABEL[r.category]}</TableCell>
                  <TableCell className="data max-md:hidden">{formatDate(r.darshanDate)}</TableCell>
                  <TableCell className="data max-md:hidden">{formatDate(r.enteredAt)}</TableCell>
                  {(manage || confirmDates) && (
                    <TableCell className="text-right">
                      <div className="flex flex-col items-end gap-2 md:flex-row md:justify-end">
                        {confirmDates && r.needsNewDate && <NewDateDialog request={r} />}
                        {manage && <RemoveEntryDialog request={r} />}
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  )
}
