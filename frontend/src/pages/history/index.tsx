import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { History } from 'lucide-react'
import { history } from '@/api/endpoints'
import { CATEGORIES, CATEGORY_LABEL, STATUS_LABEL, type Category, type LorRequest, type RequestStatus } from '@/api/types'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { EmptyState } from '@/components/app/empty-state'
import { ErrorBanner } from '@/components/app/error-banner'
import { MaskedAadhaar } from '@/components/app/masked-aadhaar'
import { NativeSelect } from '@/components/app/native-select'
import { PageHeader } from '@/components/app/page-header'
import { StatusBadge } from '@/components/app/status-badge'
import { ROLE_LABEL } from '@/components/layout/nav'
import { formatDate, formatDateTime } from '@/lib/format'
import { CancelLetterDialog } from './cancel-letter-dialog'
import { PersonLetters } from './person-letters'
import { PersonPicker, type PickedPerson } from './person-picker'

const PAGE_SIZE = 25
const STATUSES = Object.keys(STATUS_LABEL) as RequestStatus[]
const who = (v?: string | null) => (v === 'pa' || v === 'politician' ? ROLE_LABEL[v] : v ?? '')

/** Every request, and every past letter for one person. Read only, except that the politician (`canCancel`) can cancel a letter. */
export default function HistoryPage({ canCancel = false }: { canCancel?: boolean }) {
  const [week, setWeek] = useState('')
  const [category, setCategory] = useState<Category | ''>('')
  const [status, setStatus] = useState<RequestStatus | ''>('')
  const [person, setPerson] = useState<PickedPerson | null>(null)
  const [page, setPage] = useState(1)
  const filters = { week: week || undefined, category: category || undefined, status: status || undefined, personId: person?.id, page, pageSize: PAGE_SIZE }
  const list = useQuery({ queryKey: ['history', filters], queryFn: () => history.list(filters) })
  const totalPages = list.data ? Math.max(1, Math.ceil(list.data.total / PAGE_SIZE)) : 1
  // Any filter change goes back to the first page.
  const change = <T,>(set: (v: T) => void) => (v: T) => { set(v); setPage(1) }
  const filtered = !!(week || category || status || person)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="History" description={canCancel ? 'Every request, in every status and every term, newest first. You can cancel an approved letter here.' : 'Every request, in every status and every term, newest first. Nothing here can be changed.'} />

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="h-week">A day in the week</Label>
          <Input id="h-week" type="date" className="data h-11" value={week} onChange={(e) => change(setWeek)(e.target.value)} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="h-category">Category</Label>
          <NativeSelect id="h-category" className="h-11" value={category} onChange={(e) => change(setCategory)(e.target.value as Category | '')}>
            <option value="">All categories</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}
          </NativeSelect>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="h-status">Status</Label>
          <NativeSelect id="h-status" className="h-11" value={status} onChange={(e) => change(setStatus)(e.target.value as RequestStatus | '')}>
            <option value="">All statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
          </NativeSelect>
        </div>
      </div>
      <PersonPicker value={person} onChange={change(setPerson)} />

      {person && <PersonLetters personId={person.id} name={person.name} />}

      <section aria-labelledby="requests-h" className="flex flex-col gap-3">
        <h2 id="requests-h" className="text-base font-medium">{person ? `Requests for ${person.name}` : 'Requests'}</h2>
        <ErrorBanner error={list.error} />
        {list.isPending && <div role="status" aria-label="Loading history" className="flex flex-col gap-2"><Skeleton className="h-9" /><Skeleton className="h-9" /><Skeleton className="h-9" /></div>}
        {!list.isPending && !list.data && <Button variant="outline" className="h-11 self-start" onClick={() => list.refetch()}>Try again</Button>}

        {list.data && list.data.items.length === 0 && (
          <EmptyState icon={History} title="No requests found" description={filtered ? 'Nothing matches these filters.' : 'Requests appear here as soon as one is entered.'} />
        )}
        {list.data && list.data.items.length > 0 && (
          <>
            <Card className="py-0">
              <Table aria-label="Request history">
                <TableHeader>
                  <TableRow>
                    <TableHead className="max-md:hidden">Entered</TableHead><TableHead>Name</TableHead><TableHead className="max-md:hidden">Category</TableHead><TableHead>Status</TableHead>
                    <TableHead className="max-md:hidden">Entered by</TableHead><TableHead className="max-md:hidden">Decided</TableHead><TableHead className="max-md:hidden">Letter number</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>{list.data.items.map((r) => <Row key={r.id} r={r} canCancel={canCancel} />)}</TableBody>
              </Table>
            </Card>
            <div className="flex items-center gap-3">
              <Button variant="outline" className="h-11" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
              <span className="data text-sm">Page {page} of {totalPages}</span>
              <Button variant="outline" className="h-11" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</Button>
            </div>
          </>
        )}
      </section>
    </div>
  )
}

function Row({ r, canCancel }: { r: LorRequest; canCancel: boolean }) {
  const decided = r.decidedAt ? `${who(r.decidedBy)}, ${formatDateTime(r.decidedAt)}` : ''
  return (
    <TableRow>
      <TableCell className="data whitespace-nowrap max-md:hidden">{formatDate(r.enteredAt)}</TableCell>
      <TableCell className="font-medium whitespace-normal md:min-w-44">
        {r.personName}
        {/* Phone: the other columns are hidden, so the rest sits under the name. */}
        <span className="mt-1 flex flex-col text-sm font-normal text-muted-foreground md:hidden">
          <span>{CATEGORY_LABEL[r.category]}</span>
          <span>Entered {formatDate(r.enteredAt)} by {who(r.enteredBy)}</span>
          {decided && <span>Decided: {decided}</span>}
          {r.letterNumber && <span className="data break-all">{r.letterNumber}</span>}
        </span>
        <MaskedAadhaar value={r.aadhaarMasked} className="block text-sm font-normal text-muted-foreground" />
      </TableCell>
      <TableCell className="max-md:hidden">{CATEGORY_LABEL[r.category]}</TableCell>
      <TableCell>
        <StatusBadge status={r.status} />
        {/* Beside the status it belongs to, so it stays on screen on a phone. */}
        {canCancel && r.letterId && (r.status === 'approved' || r.status === 'issued') && (
          <div className="mt-2"><CancelLetterDialog request={r} letterId={r.letterId} /></div>
        )}
      </TableCell>
      <TableCell className="max-md:hidden">{who(r.enteredBy)}</TableCell>
      <TableCell className="whitespace-normal max-md:hidden">{decided}</TableCell>
      <TableCell className="data break-all whitespace-normal max-md:hidden">{r.letterNumber ?? ''}</TableCell>
    </TableRow>
  )
}
