import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { settings as settingsApi } from '@/api/endpoints'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Spinner } from '@/components/ui/spinner'
import { ErrorBanner } from '@/components/app/error-banner'
import { formatDate } from '@/lib/format'

const PHRASE = 'new term'

/** Deliberately apart from the other settings, and asks for a typed phrase, because it clears the once-per-term record. */
export function NewTerm() {
  const qc = useQueryClient()
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [asking, setAsking] = useState(false)
  const [typed, setTyped] = useState('')
  const [startedAt, setStartedAt] = useState<string | null>(null)
  const range = start && end && end > start
  const begin = useMutation({
    mutationFn: () => settingsApi.newTerm(start, end),
    onSuccess: (s) => {
      setAsking(false); setTyped(''); setStartedAt(`${formatDate(s.termStart)} to ${formatDate(s.termEnd)}`)
      setStart(''); setEnd('')
      qc.invalidateQueries({ queryKey: ['settings'] })
    },
  })
  const close = () => { if (!begin.isPending) { setAsking(false); setTyped(''); begin.reset() } }

  return (
    <section className="flex flex-col gap-3 border-t pt-6" aria-labelledby="new-term-h">
      <h2 id="new-term-h" className="text-base font-medium">Start a new term</h2>
      <p className="max-w-prose text-sm text-muted-foreground">
        Use this only when a new term begins. It clears everyone&apos;s once-per-term record, so people who already received a letter become eligible again. All old letters and history are kept.
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="nt-start">New term starts</Label>
          <Input id="nt-start" type="date" className="data h-11" value={start} onChange={(e) => setStart(e.target.value)} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="nt-end">New term ends</Label>
          <Input id="nt-end" type="date" className="data h-11" value={end} onChange={(e) => setEnd(e.target.value)} />
        </div>
      </div>
      {start && end && !range && <p role="alert" className="text-sm text-destructive">The term must end after it starts.</p>}
      {startedAt && <p role="status" className="text-sm font-medium">A new term has started: {startedAt}.</p>}
      <div>
        <Button variant="outline" className="h-11" disabled={!range} onClick={() => setAsking(true)}>Start a new term…</Button>
      </div>

      {asking && (
        <Dialog open onOpenChange={(o) => { if (!o) close() }}>
          <DialogContent showCloseButton={false}>
            <DialogHeader>
              <DialogTitle>Start a new term?</DialogTitle>
              <DialogDescription>
                New term: {formatDate(start)} to {formatDate(end)}. This clears the once-per-term record for everyone and cannot be undone. Old letters and history are kept.
              </DialogDescription>
            </DialogHeader>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="nt-confirm">Type &quot;{PHRASE}&quot; to confirm</Label>
              <Input id="nt-confirm" className="h-11" autoComplete="off" value={typed} onChange={(e) => setTyped(e.target.value)} />
            </div>
            <ErrorBanner error={begin.error} />
            <DialogFooter>
              <Button variant="outline" className="h-11" onClick={close} disabled={begin.isPending}>Cancel</Button>
              <Button variant="destructive" className="h-11" disabled={begin.isPending || typed.trim().toLowerCase() !== PHRASE} onClick={() => begin.mutate()}>
                {begin.isPending && <Spinner data-icon="inline-start" />}
                Start new term
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </section>
  )
}
