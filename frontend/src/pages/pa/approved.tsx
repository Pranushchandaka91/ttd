import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Printer } from 'lucide-react'
import { letters } from '@/api/endpoints'
import { CATEGORY_LABEL, type Letter } from '@/api/types'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ErrorBanner } from '@/components/app/error-banner'
import { EmptyState } from '@/components/app/empty-state'
import { MaskedAadhaar } from '@/components/app/masked-aadhaar'
import { PageHeader } from '@/components/app/page-header'
import { StatusBadge } from '@/components/app/status-badge'
import { formatDate } from '@/lib/format'
import { printLetter } from '@/lib/print-letter'

const PAGE_SIZE = 25

/** Read-only on purpose: the only action is Print. Letter details and numbers cannot be changed here. */
export default function ApprovedPage() {
  const qc = useQueryClient()
  const [page, setPage] = useState(1)
  const list = useQuery({ queryKey: ['letters', page], queryFn: () => letters.list({ page, pageSize: PAGE_SIZE }) })
  const print = useMutation({
    mutationFn: printLetter,
    // onSettled: a print is recorded before the PDF is fetched, so the list is stale even if the fetch fails.
    onSettled: () => qc.invalidateQueries({ queryKey: ['letters'] }),
  })

  const totalPages = list.data ? Math.max(1, Math.ceil(list.data.total / PAGE_SIZE)) : 1

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Approved" description="Letters the politician has approved. Print or reprint from here. Letter numbers and details cannot be changed." />
      <ErrorBanner error={list.error ?? print.error} />

      {list.isPending && <div role="status" aria-label="Loading letters" className="flex flex-col gap-2"><Skeleton className="h-9" /><Skeleton className="h-9" /><Skeleton className="h-9" /></div>}

      {list.data && list.data.items.length === 0 && (
        <EmptyState icon={Printer} title="No approved letters yet" description="Letters appear here after the politician approves a request." />
      )}

      {list.data && list.data.items.length > 0 && (
        <>
          <Card className="py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Letter number</TableHead><TableHead>Name</TableHead><TableHead>Aadhaar</TableHead>
                <TableHead>Category</TableHead><TableHead>Darshan</TableHead><TableHead>Status</TableHead>
                <TableHead className="text-right">Prints</TableHead><TableHead><span className="sr-only">Print</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {list.data.items.map((l) => <Row key={l.id} letter={l} busy={print.isPending && print.variables?.id === l.id} onPrint={() => print.mutate(l)} />)}
            </TableBody>
          </Table>
          </Card>
          <div className="flex items-center gap-3">
            <Button variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
            <span className="data text-sm">Page {page} of {totalPages}</span>
            <Button variant="outline" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</Button>
          </div>
        </>
      )}
    </div>
  )
}

function Row({ letter: l, busy, onPrint }: { letter: Letter; busy: boolean; onPrint: () => void }) {
  const cancelled = l.status === 'cancelled'
  return (
    <TableRow>
      <TableCell className="data break-all whitespace-normal">{l.number}</TableCell>
      <TableCell className="font-medium whitespace-normal">{l.personName}</TableCell>
      <TableCell><MaskedAadhaar value={l.aadhaarMasked} /></TableCell>
      <TableCell>{CATEGORY_LABEL[l.category]}</TableCell>
      <TableCell className="data">{formatDate(l.darshanDate)}</TableCell>
      <TableCell><StatusBadge status={l.status} /></TableCell>
      <TableCell className="data text-right">{l.printCount}</TableCell>
      <TableCell className="text-right">
        {!cancelled && (
          <Button variant={l.printCount > 0 ? 'outline' : 'default'} size="sm" disabled={busy} onClick={onPrint}
            aria-label={`${l.printCount > 0 ? 'Reprint' : 'Print'} ${l.number}`}>
            {busy ? <Spinner data-icon="inline-start" /> : <Printer data-icon="inline-start" />}
            {l.printCount > 0 ? 'Reprint' : 'Print'}
          </Button>
        )}
      </TableCell>
    </TableRow>
  )
}
