import { useQuery } from '@tanstack/react-query'
import { history } from '@/api/endpoints'
import { CATEGORY_LABEL } from '@/api/types'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ErrorBanner } from '@/components/app/error-banner'
import { StatusBadge } from '@/components/app/status-badge'
import { formatDate } from '@/lib/format'

/** Every letter one person has received, across terms. Read only. */
export function PersonLetters({ personId, name }: { personId: string; name: string }) {
  const letters = useQuery({ queryKey: ['person-history', personId], queryFn: () => history.person(personId) })
  return (
    <section aria-labelledby="person-letters-h" className="flex flex-col gap-3">
      <h2 id="person-letters-h" className="text-base font-medium">Letters {name} has received</h2>
      <ErrorBanner error={letters.error} />
      {letters.isPending && <Skeleton role="status" aria-label="Loading letters" className="h-16" />}
      {letters.data && letters.data.length === 0 && <p className="text-sm text-muted-foreground">No letters yet.</p>}
      {letters.data && letters.data.length > 0 && (
        <Card className="py-0">
          <Table aria-label={`Letters for ${name}`}>
            <TableHeader>
              <TableRow><TableHead>Letter number</TableHead><TableHead>Term</TableHead><TableHead>Category</TableHead><TableHead>Darshan</TableHead><TableHead>Status</TableHead></TableRow>
            </TableHeader>
            <TableBody>
              {letters.data.map((l) => (
                <TableRow key={l.id}>
                  <TableCell className="data break-all whitespace-normal">
                    {l.number}
                    <span className="mt-1 flex flex-col text-sm font-normal text-muted-foreground md:hidden">
                      <span>Term {l.term ?? 'not recorded'}, {CATEGORY_LABEL[l.category]}</span>
                      <span>Darshan {formatDate(l.darshanDate)}</span>
                    </span>
                  </TableCell>
                  <TableCell className="data max-md:hidden">{l.term ?? 'Not recorded'}</TableCell>
                  <TableCell className="max-md:hidden">{CATEGORY_LABEL[l.category]}</TableCell>
                  <TableCell className="data max-md:hidden">{formatDate(l.darshanDate)}</TableCell>
                  <TableCell><StatusBadge status={l.status} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </section>
  )
}
