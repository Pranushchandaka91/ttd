import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { CalendarClock } from 'lucide-react'
import { requests } from '@/api/endpoints'
import type { LorRequest } from '@/api/types'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { ErrorBanner } from '@/components/app/error-banner'
import { formatDate, todayIso } from '@/lib/format'

/** DEFAULT pending client answer Q3: the PA confirms a new darshan date before a carried-over request can be approved. Nothing else is editable. */
export function NewDateDialog({ request }: { request: LorRequest }) {
  const qc = useQueryClient()
  const [open, setOpen] = useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button size="sm" className="h-11" aria-label={`Set a new darshan date for ${request.personName}`} />}>
        <CalendarClock data-icon="inline-start" />Set new date
      </DialogTrigger>
      <DialogContent showCloseButton={false}>
        {/* Mounted only while open, so every opening starts from the saved dates. */}
        {open && <Body request={request} onClose={() => setOpen(false)} onDone={() => { qc.invalidateQueries({ queryKey: ['priority'] }); qc.invalidateQueries({ queryKey: ['queue'] }); setOpen(false) }} />}
      </DialogContent>
    </Dialog>
  )
}

type Errors = { darshanDate?: string; accommodationTo?: string }

function check(darshan: string, from: string, to: string): Errors {
  const e: Errors = {}
  if (!darshan) e.darshanDate = 'Enter the new darshan date'
  else if (darshan < todayIso()) e.darshanDate = 'The darshan date cannot be in the past'
  if (from && to && to < from) e.accommodationTo = 'The end date is before the start date'
  else if (!!from !== !!to) e.accommodationTo = 'Enter both accommodation dates, or neither'
  return e
}

function Body({ request, onClose, onDone }: { request: LorRequest; onClose: () => void; onDone: () => void }) {
  const [darshan, setDarshan] = useState('')
  const [from, setFrom] = useState(request.accommodationFrom ?? '')
  const [to, setTo] = useState(request.accommodationTo ?? '')
  const [errors, setErrors] = useState<Errors>({})
  const save = useMutation({
    mutationFn: () => requests.updateDates(request.id, { darshanDate: darshan, accommodationFrom: from || null, accommodationTo: to || null }),
    onSuccess: onDone,
  })
  function submit() {
    const e = check(darshan, from, to)
    setErrors(e)
    if (Object.keys(e).length === 0) save.mutate()
  }
  return (
    <>
      <DialogHeader>
        <DialogTitle>New darshan date for {request.personName}</DialogTitle>
        <DialogDescription>
          The old date, {formatDate(request.darshanDate)}, has passed. Once you save, the politician can approve this request, and it keeps its place on the priority list. Nothing else on the request can be changed.
        </DialogDescription>
      </DialogHeader>
      <FieldGroup>
        <Field data-invalid={!!errors.darshanDate || undefined}>
          <FieldLabel htmlFor="nd-darshan">New darshan date</FieldLabel>
          <Input id="nd-darshan" type="date" className="data h-11" min={todayIso()} value={darshan} onChange={(e) => setDarshan(e.target.value)} aria-invalid={!!errors.darshanDate} />
          {errors.darshanDate && <FieldError>{errors.darshanDate}</FieldError>}
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="nd-from">Accommodation from (optional)</FieldLabel>
            <Input id="nd-from" type="date" className="data h-11" value={from} onChange={(e) => setFrom(e.target.value)} />
          </Field>
          <Field data-invalid={!!errors.accommodationTo || undefined}>
            <FieldLabel htmlFor="nd-to">Accommodation to (optional)</FieldLabel>
            <Input id="nd-to" type="date" className="data h-11" value={to} onChange={(e) => setTo(e.target.value)} aria-invalid={!!errors.accommodationTo} />
            {errors.accommodationTo && <FieldError>{errors.accommodationTo}</FieldError>}
          </Field>
        </div>
        <FieldDescription>Accommodation dates are kept as they were unless you change them here.</FieldDescription>
      </FieldGroup>
      <ErrorBanner error={save.error} />
      <DialogFooter>
        <Button variant="outline" className="h-11" onClick={onClose} disabled={save.isPending}>Cancel</Button>
        <Button className="h-11" disabled={save.isPending} onClick={submit}>
          {save.isPending && <Spinner data-icon="inline-start" />}
          Save new date
        </Button>
      </DialogFooter>
    </>
  )
}
