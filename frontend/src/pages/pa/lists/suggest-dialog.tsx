import { useState } from 'react'
import { UserPlus } from 'lucide-react'
import { lists } from '@/api/endpoints'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { PersonForm } from './person-form'

/** The PA's way to propose a Party person. Mounted only while open, so closing forgets everything typed. */
export function SuggestDialog() {
  const [open, setOpen] = useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" />}><UserPlus data-icon="inline-start" />Suggest a person</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Suggest a person for the Party list</DialogTitle>
          <DialogDescription>The politician confirms it. Until then the person shows as pending and cannot be used for a request.</DialogDescription>
        </DialogHeader>
        {open && <PersonForm list="party" submitLabel="Send suggestion" save={lists.suggest} onDone={() => setOpen(false)} />}
      </DialogContent>
    </Dialog>
  )
}
