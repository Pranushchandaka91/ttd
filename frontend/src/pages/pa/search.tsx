import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { Search as SearchIcon, UserPlus } from 'lucide-react'
import { people } from '@/api/endpoints'
import type { Person } from '@/api/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ErrorBanner } from '@/components/app/error-banner'
import { EmptyState } from '@/components/app/empty-state'
import { MaskedAadhaar } from '@/components/app/masked-aadhaar'
import { PageHeader } from '@/components/app/page-header'
import { detectKind, KIND_HINT, normalise, type SearchKind } from '@/lib/search-kind'
import { setPrefill } from '@/lib/prefill'
import { useBasePath } from '@/lib/use-base-path'

export default function SearchPage() {
  const navigate = useNavigate()
  const base = useBasePath()
  const [text, setText] = useState('')
  const [searched, setSearched] = useState<{ kind: SearchKind; value: string } | null>(null)
  const kind = detectKind(text)

  const search = useMutation({
    mutationFn: ({ kind, value }: { kind: SearchKind; value: string }) => people.search(kind, value),
  })

  function submit(e: FormEvent) {
    e.preventDefault()
    if (!text.trim()) return
    const value = normalise(text, kind)
    setSearched({ kind, value })
    search.mutate({ kind, value })
    // A typed Aadhaar number is not shown again after it has been sent.
    if (kind === 'aadhaar') setText('')
  }

  function enterAsNew() {
    if (!searched) return
    setPrefill(
      searched.kind === 'aadhaar' ? { aadhaar: searched.value }
        : searched.kind === 'phone' ? { cellNumber: searched.value }
          : { name: searched.value },
    )
    navigate(`${base}/new`)
  }

  const results = search.data

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Search" description="Check whether someone is already on a list before you start a request." />
      <Card>
        <CardContent>
          <form onSubmit={submit} role="search">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="q">Aadhaar number, phone number or name</FieldLabel>
                <InputGroup>
                  <InputGroupAddon><SearchIcon /></InputGroupAddon>
                  <InputGroupInput id="q" value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" autoFocus
                    aria-describedby="q-hint" className={kind === 'name' ? '' : 'data'} />
                  <InputGroupAddon align="inline-end">
                    <InputGroupButton type="submit" variant="default" disabled={search.isPending}>Search</InputGroupButton>
                  </InputGroupAddon>
                </InputGroup>
                <FieldDescription id="q-hint">{text.trim() ? KIND_HINT[kind] : 'The type is detected as you type'}</FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>

      {search.isPending && (
        <div className="flex flex-col gap-2" aria-label="Searching" role="status">
          <Skeleton className="h-9 w-full" /><Skeleton className="h-9 w-full" />
        </div>
      )}
      <ErrorBanner error={search.error} />

      {results && results.length === 0 && (
        <EmptyState icon={SearchIcon} title="No one found" description="This person is not on the Party or Friends & Family list.">
          <Button onClick={enterAsNew}><UserPlus data-icon="inline-start" />Enter as a new person</Button>
        </EmptyState>
      )}

      {results && results.length > 0 && <ResultTable rows={results} onRequest={(p) => {
        setPrefill({ personId: p.id, personLabel: p.name, category: p.list === 'party' ? 'party' : 'friends_family', cellNumber: p.phone })
        navigate(`${base}/new`)
      }} />}
    </div>
  )
}

function ResultTable({ rows, onRequest }: { rows: Person[]; onRequest: (p: Person) => void }) {
  return (
    <Card className="py-0">
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead><TableHead>List</TableHead><TableHead>Role or relation</TableHead>
          <TableHead>Phone</TableHead><TableHead>Aadhaar</TableHead><TableHead><span className="sr-only">Action</span></TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((p) => (
          <TableRow key={p.id}>
            <TableCell className="font-medium">{p.name}</TableCell>
            <TableCell>
              {p.list === 'party' ? 'Party' : 'Friends & Family'}
              {p.status === 'pending' && <Badge variant="notice" className="ml-2">Pending confirmation</Badge>}
            </TableCell>
            <TableCell>{p.list === 'party' ? [p.partyRole, p.place].filter(Boolean).join(', ') : p.relation}</TableCell>
            <TableCell className="data">{p.phone}</TableCell>
            <TableCell><MaskedAadhaar value={p.aadhaarMasked} /></TableCell>
            <TableCell className="text-right">
              <Button variant="outline" size="sm" onClick={() => onRequest(p)}>New request</Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
    </Card>
  )
}
