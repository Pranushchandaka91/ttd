import { useState } from 'react'
import { Pencil, UserPlus } from 'lucide-react'
import { lists } from '@/api/endpoints'
import { CATEGORY_LABEL, type ListName, type Person } from '@/api/types'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { PersonForm } from './person-form'

const LIST_LABEL: Record<ListName, string> = { party: CATEGORY_LABEL.party, 'friends-family': CATEGORY_LABEL.friends_family }

/** Politician only: add someone to a list directly, or edit a person already on it. */
export function PersonDialog({ list, person }: { list: ListName; person?: Person }) {
  const [open, setOpen] = useState(false)
  const label = LIST_LABEL[list]
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={person
          ? <Button variant="ghost" size="sm" className="h-11" aria-label={`Edit ${person.name}`} />
          : <Button variant="outline" />}
      >
        {person ? <Pencil data-icon="inline-start" /> : <UserPlus data-icon="inline-start" />}
        {person ? 'Edit' : 'Add a person'}
      </DialogTrigger>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>{person ? `Edit ${person.name}` : `Add a person to the ${label} list`}</DialogTitle>
          <DialogDescription>
            {person ? 'Changes are recorded in the audit log.' : 'The person can be used for requests straight away. This is recorded in the audit log.'}
          </DialogDescription>
        </DialogHeader>
        {open && (
          <PersonForm
            list={list}
            person={person}
            submitLabel={person ? 'Save changes' : 'Add person'}
            save={(input) => (person ? lists.update(list, person.id, input) : lists.add(list, input))}
            onDone={() => setOpen(false)}
            onCancel={() => setOpen(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}
