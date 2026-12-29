import { useState, type FormEvent } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Search, Users } from 'lucide-react'
import { AADHAAR_FILTER_MESSAGE, lists } from '@/api/endpoints'
import type { ListName } from '@/api/types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ErrorBanner } from '@/components/app/error-banner'
import { EmptyState } from '@/components/app/empty-state'
import { MaskedAadhaar } from '@/components/app/masked-aadhaar'
import { PageHeader } from '@/components/app/page-header'
import { UserError } from '@/lib/user-error'
import { PendingSuggestions } from './pending-suggestions'
import { PersonDialog } from './person-dialog'
import { RemovePersonDialog } from './remove-person-dialog'
import { SuggestDialog } from './suggest-dialog'

const PAGE_SIZE = 25

/**
 * The PA sees the lists and can suggest a Party person. With `manage` (the politician's screen) the same page
 * adds Add, Edit and Remove, and Confirm or Reject on suggestions. The server enforces who may do what.
 */
export default function ListsPage({ manage = false }: { manage?: boolean }) {
  const [list, setList] = useState<ListName>('party')
  const [text, setText] = useState('')
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  const data = useQuery({ queryKey: ['list', list, q, page], queryFn: () => lists.get(list, { q: q || undefined, page, pageSize: PAGE_SIZE }) })
  const totalPages = data.data ? Math.max(1, Math.ceil(data.data.total / PAGE_SIZE)) : 1
  const party = list === 'party'

  const [refused, setRefused] = useState(false)

  function find(e: FormEvent) {
    e.preventDefault()
    setPage(1)
    // A typed Aadhaar number is dropped here, so it never reaches state, the query key or a URL.
    const looksLikeAadhaar = text.replace(/\D/g, '').length >= 12
    setRefused(looksLikeAadhaar)
    setText(looksLikeAadhaar ? '' : text)
    setQ(looksLikeAadhaar ? '' : text.trim())
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Lists"
        description={manage
          ? 'The people who can be given a letter. Only you can add, change or remove them. People the PA suggests wait here until you confirm them.'
          : 'The people the politician has put on each list. You can look but not change them. A new party member is only a suggestion until the politician confirms.'}
        actions={manage ? <PersonDialog list={list} /> : party && <SuggestDialog />}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs value={list} onValueChange={(v) => { setList(v as ListName); setPage(1) }}>
          <TabsList><TabsTrigger value="party">Party</TabsTrigger><TabsTrigger value="friends-family">Friends &amp; Family</TabsTrigger></TabsList>
        </Tabs>
        <form onSubmit={find} role="search" className="flex w-full max-w-sm gap-2">
          <InputGroup>
            <InputGroupAddon><Search /></InputGroupAddon>
            <InputGroupInput aria-label="Filter by name or phone" placeholder="Name or phone" value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" />
          </InputGroup>
          <Button type="submit" variant="outline">Filter</Button>
        </form>
      </div>

      {party && <PendingSuggestions manage={manage} />}
      <ErrorBanner error={refused ? new UserError(AADHAAR_FILTER_MESSAGE, 'Use Search instead') : data.error} />
      {data.isPending && <div role="status" aria-label="Loading list" className="flex flex-col gap-2"><Skeleton className="h-9" /><Skeleton className="h-9" /><Skeleton className="h-9" /></div>}
      {data.data && data.data.items.length === 0 && (
        <EmptyState icon={Users} title="No one found" description={q ? 'Nothing matches that filter.' : 'This list is empty.'} />
      )}
      {data.data && data.data.items.length > 0 && (
        <>
          <Card className="py-0">
          <Table aria-label={party ? 'Party list' : 'Friends and Family list'}>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                {party ? <><TableHead className="max-md:hidden">Role</TableHead><TableHead className="max-md:hidden">Mandal or village</TableHead></> : <TableHead className="max-md:hidden">Relation</TableHead>}
                <TableHead className="max-md:hidden">Phone</TableHead><TableHead className="max-md:hidden">Aadhaar</TableHead>
                {manage && <TableHead><span className="sr-only">Actions</span></TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.data.items.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium whitespace-normal">
                    {p.name}
                    {p.status === 'pending' && <Badge variant="notice" className="mt-1 flex w-fit md:ml-2 md:mt-0 md:inline-flex">Pending, awaiting confirmation</Badge>}
                    {/* Phone: the other columns are hidden so the Edit and Remove buttons stay on screen. */}
                    <span className="mt-1 block text-sm font-normal text-muted-foreground md:hidden">
                      {party ? `${p.partyRole ?? ''}, ${p.place ?? ''}` : p.relation}
                    </span>
                  </TableCell>
                  {party ? <><TableCell className="max-md:hidden">{p.partyRole}</TableCell><TableCell className="max-md:hidden">{p.place}</TableCell></> : <TableCell className="max-md:hidden">{p.relation}</TableCell>}
                  <TableCell className="data max-md:hidden">{p.phone}</TableCell>
                  <TableCell className="max-md:hidden"><MaskedAadhaar value={p.aadhaarMasked} /></TableCell>
                  {manage && (
                    <TableCell className="text-right">
                      <div className="flex flex-col items-end md:flex-row md:justify-end">
                        <PersonDialog list={list} person={p} />
                        <RemovePersonDialog list={list} person={p} />
                      </div>
                    </TableCell>
                  )}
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
