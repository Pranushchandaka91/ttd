import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { letters } from '@/api/endpoints'
import type { LorRequest } from '@/api/types'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { ErrorBanner } from '@/components/app/error-banner'

/**
 * Politician only. Cancelling cannot be undone from the screen.
 * DEFAULT pending client answer Q6: the weekly slot and the once-per-term record are returned.
 */
export function CancelLetterDialog({ request, letterId }: { request: LorRequest; letterId: string }) {
  const qc = useQueryClient()
  const [open, setOpen] = useState(false)
  const done = () => {
    for (const key of ['history', 'person-history', 'queue', 'letters']) qc.invalidateQueries({ queryKey: [key] })
    setOpen(false)
  }
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" size="sm" className="h-11 text-destructive" aria-label={`Cancel the letter for ${request.personName}`} />}>
        Cancel letter
      </DialogTrigger>
      <DialogContent showCloseButton={false}>
        {/* Mounted only while open, so every opening starts with an empty reason. */}
        {open && <Body request={request} letterId={letterId} onClose={() => setOpen(false)} onDone={done} />}
      </DialogContent>
    </Dialog>
  )
}

function Body({ request, letterId, onClose, onDone }: { request: LorRequest; letterId: string; onClose: () => void; onDone: () => void }) {
  const [reason, setReason] = useState('')
  const cancel = useMutation({ mutationFn: () => letters.cancel(letterId, reason.trim()), onSuccess: onDone })
  return (
    <>
      <DialogHeader>
        <DialogTitle>Cancel letter {request.letterNumber}?</DialogTitle>
        <DialogDescription>
          The letter for {request.personName} is marked Cancelled and can no longer be printed. Its number is kept and never used again.
          This week&apos;s slot and the person&apos;s once-per-term record are given back. This cannot be undone here.
        </DialogDescription>
      </DialogHeader>
      <Field>
        <FieldLabel htmlFor="cancel-reason">Reason</FieldLabel>
        <Textarea id="cancel-reason" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />
        <FieldDescription>Required, at least 3 characters. It is saved in the audit log.</FieldDescription>
      </Field>
      <ErrorBanner error={cancel.error} />
      <DialogFooter>
        <Button variant="outline" className="h-11" onClick={onClose} disabled={cancel.isPending}>Keep the letter</Button>
        <Button variant="destructive" className="h-11" disabled={cancel.isPending || reason.trim().length < 3} onClick={() => cancel.mutate()}>
          {cancel.isPending && <Spinner data-icon="inline-start" />}
          Cancel letter
        </Button>
      </DialogFooter>
    </>
  )
}
