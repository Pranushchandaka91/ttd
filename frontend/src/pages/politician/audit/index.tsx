import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ScrollText } from 'lucide-react'
import { audit } from '@/api/endpoints'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { EmptyState } from '@/components/app/empty-state'
import { ErrorBanner } from '@/components/app/error-banner'
import { NativeSelect } from '@/components/app/native-select'
import { PageHeader } from '@/components/app/page-header'
import { ROLE_LABEL } from '@/components/layout/nav'
import { formatDateTime } from '@/lib/format'
import { redactAadhaar } from '@/lib/redact-aadhaar'

const PAGE_SIZE = 25

/** Action types by the prefix the server uses, in plain words. */
const ACTION_TYPES = [
  ['auth', 'Sign-ins'], ['people', 'Searches'], ['request', 'Requests, approvals and rejections'],
  ['list', 'List changes'], ['letter', 'Letters printed or cancelled'], ['priority', 'Priority list'],
  ['settings', 'Settings changes'], ['term', 'New term'],
] as const

/** Read-only. There is deliberately no edit, delete or export control on this screen. */
export default function AuditPage() {
  const [user, setUser] = useState('')
  const [action, setAction] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [page, setPage] = useState(1)
  const badRange = !!from && !!to && from > to

  const log = useQuery({
    queryKey: ['audit', { user, action, from, to, page }],
    queryFn: () => audit.list({ user: user || undefined, action: action || undefined, from: from || undefined, to: to || undefined, page, pageSize: PAGE_SIZE }),
    enabled: !badRange,
  })
  const totalPages = log.data ? Math.max(1, Math.ceil(log.data.total / PAGE_SIZE)) : 1
  // Any filter change goes back to the first page.
  const filter = (set: (v: string) => void) => (e: { target: { value: string } }) => { set(e.target.value); setPage(1) }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Audit log" description="Every recorded action: who did it, what, when, and which record. Entries cannot be changed or removed." />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="audit-user">Who</Label>
          <NativeSelect id="audit-user" value={user} onChange={filter(setUser)}>
            <option value="">Everyone</option>
            <option value="pa">{ROLE_LABEL.pa}</option>
            <option value="politician">{ROLE_LABEL.politician}</option>
          </NativeSelect>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="audit-action">What</Label>
          <NativeSelect id="audit-action" value={action} onChange={filter(setAction)}>
            <option value="">All actions</option>
            {ACTION_TYPES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </NativeSelect>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="audit-from">From</Label>
          <Input id="audit-from" type="date" className="data" value={from} onChange={filter(setFrom)} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="audit-to">To</Label>
          <Input id="audit-to" type="date" className="data" value={to} onChange={filter(setTo)} />
        </div>
      </div>
      {badRange && <p role="alert" className="text-sm text-destructive">The From date is after the To date.</p>}

      <ErrorBanner error={log.error} />
      {log.isPending && !badRange && <div role="status" aria-label="Loading audit log" className="flex flex-col gap-2"><Skeleton className="h-9" /><Skeleton className="h-9" /><Skeleton className="h-9" /></div>}

      {log.data && log.data.items.length === 0 && (
        <EmptyState icon={ScrollText} title="No entries" description="Nothing matches these filters." />
      )}

      {log.data && log.data.items.length > 0 && (
        <>
          <Card className="py-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>When</TableHead><TableHead>Who</TableHead><TableHead>What</TableHead>
                  <TableHead className="max-md:hidden">Action</TableHead><TableHead className="max-md:hidden">Record</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {log.data.items.map((e) => (
                  <TableRow key={e.id}>
                    <TableCell className="data whitespace-nowrap">{formatDateTime(e.at)}</TableCell>
                    <TableCell>{ROLE_LABEL[e.actor]}</TableCell>
                    {/* Summaries can be long (a reason, a letter number), so this column wraps. On a phone the action and record sit underneath. */}
                    <TableCell className="whitespace-normal break-words">
                      {redactAadhaar(e.summary)}
                      <span className="data mt-1 block text-xs text-muted-foreground md:hidden">{e.action}{e.recordId ? `, ${e.recordId}` : ''}</span>
                    </TableCell>
                    <TableCell className="data text-muted-foreground max-md:hidden">{e.action}</TableCell>
                    <TableCell className="data break-all whitespace-normal text-muted-foreground max-md:hidden">{e.recordId ?? ''}</TableCell>
                  </TableRow>
                ))}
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
