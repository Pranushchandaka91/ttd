import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Trash2 } from 'lucide-react'
import { lists } from '@/api/endpoints'
import type { ListName, Person } from '@/api/types'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Spinner } from '@/components/ui/spinner'
import { ErrorBanner } from '@/components/app/error-banner'

/** Politician only. Says plainly what removing means before it happens. */
export function RemovePersonDialog({ list, person }: { list: ListName; person: Person }) {
  const qc = useQueryClient()
  const [open, setOpen] = useState(false)
  const remove = useMutation({
    mutationFn: () => lists.remove(list, person.id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['list'] }); setOpen(false) },
  })
  return (
    <Dialog open={open} onOpenChange={(o) => { if (!remove.isPending) { setOpen(o); if (!o) remove.reset() } }}>
      <DialogTrigger render={<Button variant="ghost" size="sm" className="h-11 text-destructive" aria-label={`Remove ${person.name}`} />}>
        <Trash2 data-icon="inline-start" />Remove
      </DialogTrigger>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>Remove {person.name}?</DialogTitle>
          <DialogDescription>
            They will no longer be eligible, and new requests for them will be flagged Not eligible. Letters already issued and past history are kept. The removal is recorded in the audit log.
          </DialogDescription>
        </DialogHeader>
        <ErrorBanner error={remove.error} />
        <DialogFooter>
          <Button variant="outline" className="h-11" onClick={() => setOpen(false)} disabled={remove.isPending}>Cancel</Button>
          <Button variant="destructive" className="h-11" onClick={() => remove.mutate()} disabled={remove.isPending}>
            {remove.isPending && <Spinner data-icon="inline-start" />}
            Remove {person.name}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
