import { useState } from 'react'
import { CircleCheck } from 'lucide-react'
import type { LorRequest } from '@/api/types'
import { ApiError } from '@/api/client'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { ErrorBanner } from '@/components/app/error-banner'
import { useDecision, type DecisionKind } from './use-decision'

const COPY: Record<DecisionKind, { title: string; confirm: string; done: string }> = {
  approve: { title: 'Approve this letter', confirm: 'Approve', done: 'Approved' },
  'approve-anyway': { title: 'Approve a Not eligible request', confirm: 'Approve anyway', done: 'Approved anyway' },
  reject: { title: 'Reject this request', confirm: 'Reject', done: 'Rejected' },
}

/** The dialog is mounted only while open, so every opening gets a fresh idempotency key and an empty reason. */
export function DecisionDialog({ request, kind, onClose }: { request: LorRequest; kind: DecisionKind; onClose: () => void }) {
  const [reason, setReason] = useState('')
  const decision = useDecision(request.id, kind)
  const copy = COPY[kind]
  const needsReason = kind === 'approve-anyway'
  const done = decision.isSuccess
  const conflict = decision.error instanceof ApiError && (decision.error.code === 'QUOTA_EXHAUSTED' || decision.error.code === 'ALREADY_DECIDED')

  return (
    <Dialog open onOpenChange={(open) => { if (!open && !decision.isPending) onClose() }}>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>{done ? copy.done : copy.title}</DialogTitle>
          <DialogDescription>{request.personName}, darshan on {request.darshanDate}</DialogDescription>
        </DialogHeader>

        {done ? (
          <p className="flex items-center gap-2 text-sm" role="status">
            <CircleCheck className="size-4 text-eligible" />
            {decision.data ? <>Letter number <span className="data font-medium">{decision.data.number}</span></> : 'The request is closed.'}
          </p>
        ) : (
          <>
            {kind === 'approve-anyway' && (
              <p className="text-sm text-muted-foreground">Flagged Not eligible: {request.reason}. Your reason is saved in the audit log.</p>
            )}
            {(needsReason || kind === 'reject') && (
              <Field>
                <FieldLabel htmlFor="reason">{needsReason ? 'Reason' : 'Reason (optional)'}</FieldLabel>
                <Textarea id="reason" value={reason} onChange={(e) => setReason(e.target.value)} rows={3} />
                {needsReason && <FieldDescription>Required, at least 3 characters.</FieldDescription>}
              </Field>
            )}
            <ErrorBanner error={decision.error} />
          </>
        )}

        <DialogFooter>
          {done || conflict ? (
            <Button className="h-11" onClick={onClose}>{done ? 'Done' : 'Back to queue'}</Button>
          ) : (
            <>
              <Button variant="outline" className="h-11" onClick={onClose} disabled={decision.isPending}>Cancel</Button>
              <Button className="h-11" variant={kind === 'reject' ? 'destructive' : 'default'}
                disabled={decision.isPending || (needsReason && reason.trim().length < 3)}
                onClick={() => decision.mutate(reason)}>
                {decision.isPending && <Spinner data-icon="inline-start" />}
                {copy.confirm}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
