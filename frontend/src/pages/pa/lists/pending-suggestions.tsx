import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, X } from 'lucide-react'
import { lists } from '@/api/endpoints'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table'
import { ErrorBanner } from '@/components/app/error-banner'
import { MaskedAadhaar } from '@/components/app/masked-aadhaar'

/**
 * People the PA has suggested for the Party list. They wait here until the politician decides.
 * `manage` is the politician's view: Confirm and Reject. The PA's view has no buttons.
 */
export function PendingSuggestions({ manage = false }: { manage?: boolean }) {
  const qc = useQueryClient()
  const suggestions = useQuery({ queryKey: ['list', 'suggestions'], queryFn: lists.suggestions })
  const decide = useMutation({
    mutationFn: ({ id, accept }: { id: string; accept: boolean }) => (accept ? lists.confirm(id) : lists.rejectSuggestion(id)),
    // Refresh whatever the outcome, so a suggestion decided elsewhere does not linger.
    onSettled: () => qc.invalidateQueries({ queryKey: ['list'] }),
  })
  if (!suggestions.data || suggestions.data.length === 0) return null
  const busy = (id: string) => decide.isPending && decide.variables?.id === id
  return (
    <Card className="py-0">
      <CardHeader className="pt-4">
        <CardTitle>{manage ? 'Pending suggestions' : 'Waiting for the politician'}</CardTitle>
        <CardDescription>
          {manage ? 'Suggested by the PA. Confirm to add the person to the Party list, or reject to remove the suggestion.' : 'Suggested people cannot be used for a request until the politician confirms them.'}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 px-0">
        {manage && <div className="px-4"><ErrorBanner error={decide.error} /></div>}
        <Table aria-label={manage ? 'Pending suggestions' : 'Suggested people waiting for the politician'}>
          <TableBody>
            {suggestions.data.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-medium whitespace-normal">
                  {p.name}
                  <Badge variant="notice" className="mt-1 flex w-fit md:ml-2 md:mt-0 md:inline-flex">Pending, awaiting confirmation</Badge>
                  <span className="mt-1 block text-sm font-normal text-muted-foreground md:hidden">{p.partyRole}, {p.place}, <MaskedAadhaar value={p.aadhaarMasked} /></span>
                </TableCell>
                <TableCell className="max-md:hidden">{p.partyRole}</TableCell>
                <TableCell className="max-md:hidden">{p.place}</TableCell>
                <TableCell className="data max-md:hidden">{p.phone}</TableCell>
                <TableCell className="max-md:hidden"><MaskedAadhaar value={p.aadhaarMasked} /></TableCell>
                {manage && (
                  <TableCell className="text-right">
                    <div className="flex flex-col items-end gap-2 md:flex-row md:justify-end">
                      <Button size="sm" className="h-11" disabled={busy(p.id)} aria-label={`Confirm ${p.name}`} onClick={() => decide.mutate({ id: p.id, accept: true })}>
                        <Check data-icon="inline-start" />Confirm
                      </Button>
                      <Button size="sm" variant="outline" className="h-11" disabled={busy(p.id)} aria-label={`Reject ${p.name}`} onClick={() => decide.mutate({ id: p.id, accept: false })}>
                        <X data-icon="inline-start" />Reject
                      </Button>
                    </div>
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
