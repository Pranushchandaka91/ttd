import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { priority } from '@/api/endpoints'
import type { LorRequest } from '@/api/types'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { ErrorBanner } from '@/components/app/error-banner'

/** Politician only. Asks for a reason, then confirms, and the server records both. */
export function RemoveEntryDialog({ request }: { request: LorRequest }) {
  const qc = useQueryClient()
  const [open, setOpen] = useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" size="sm" className="h-11" aria-label={`Remove ${request.personName} from the priority list`} />}>Remove</DialogTrigger>
      <DialogContent showCloseButton={false}>
        {/* Mounted only while open, so every opening starts with an empty reason. */}
        {open && <Body request={request} onClose={() => setOpen(false)} onDone={() => { qc.invalidateQueries({ queryKey: ['priority'] }); qc.invalidateQueries({ queryKey: ['queue'] }); setOpen(false) }} />}
      </DialogContent>
    </Dialog>
  )
}

function Body({ request, onClose, onDone }: { request: LorRequest; onClose: () => void; onDone: () => void }) {
  const [reason, setReason] = useState('')
  const remove = useMutation({ mutationFn: () => priority.remove(request.id, reason.trim()), onSuccess: onDone })
  return (
    <>
      <DialogHeader>
        <DialogTitle>Remove {request.personName} from the priority list?</DialogTitle>
        <DialogDescription>
          The request loses its place at the top and goes back into the normal queue to be decided like any other. Your reason is saved in the audit log.
        </DialogDescription>
      </DialogHeader>
      <Field>
        <FieldLabel htmlFor="prio-reason">Reason</FieldLabel>
        <Textarea id="prio-reason" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />
        <FieldDescription>Required, at least 3 characters.</FieldDescription>
      </Field>
      <ErrorBanner error={remove.error} />
      <DialogFooter>
        <Button variant="outline" className="h-11" onClick={onClose} disabled={remove.isPending}>Cancel</Button>
        <Button variant="destructive" className="h-11" disabled={remove.isPending || reason.trim().length < 3} onClick={() => remove.mutate()}>
          {remove.isPending && <Spinner data-icon="inline-start" />}
          Remove from priority list
        </Button>
      </DialogFooter>
    </>
  )
}
