import { useState, type FormEvent } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Search, X } from 'lucide-react'
import { people } from '@/api/endpoints'
import type { Person } from '@/api/types'
import { Button } from '@/components/ui/button'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { ErrorBanner } from '@/components/app/error-banner'
import { MaskedAadhaar } from '@/components/app/masked-aadhaar'
import { UserError } from '@/lib/user-error'

export type PickedPerson = { id: string; name: string }

/** Finds a person by name so history can be narrowed to them. Aadhaar numbers are not searched here: use Search for that. */
export function PersonPicker({ value, onChange }: { value: PickedPerson | null; onChange: (p: PickedPerson | null) => void }) {
  const [text, setText] = useState('')
  const [refused, setRefused] = useState(false)
  const find = useMutation({ mutationFn: (name: string) => people.search('name', name) })

  function submit(e: FormEvent) {
    e.preventDefault()
    const looksLikeAadhaar = text.replace(/\D/g, '').length >= 12
    setRefused(looksLikeAadhaar)
    if (looksLikeAadhaar) { setText(''); find.reset(); return }
    if (text.trim()) find.mutate(text.trim())
  }
  const pick = (p: Person) => { onChange({ id: p.id, name: p.name }); setText(''); find.reset() }

  if (value) {
    return (
      <div className="flex items-center gap-2 text-sm">
        <span>Person: <span className="font-medium">{value.name}</span></span>
        <Button variant="outline" size="sm" className="h-11" aria-label={`Clear the person filter, ${value.name}`} onClick={() => onChange(null)}>
          <X data-icon="inline-start" />Clear
        </Button>
      </div>
    )
  }
  return (
    <div className="flex flex-col gap-2">
      <form onSubmit={submit} role="search" className="flex max-w-sm gap-2">
        <InputGroup>
          <InputGroupAddon><Search /></InputGroupAddon>
          <InputGroupInput aria-label="Find a person by name" placeholder="Find a person by name" value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" className="h-11" />
        </InputGroup>
        <Button type="submit" variant="outline" className="h-11">Find</Button>
      </form>
      <ErrorBanner error={refused ? new UserError('Use Search to look up an Aadhaar number. Here, type a name.', 'Use Search instead') : find.error} />
      {find.data && find.data.length === 0 && <p className="text-sm text-muted-foreground">No one with that name.</p>}
      {find.data && find.data.length > 0 && (
        <ul aria-label="People found" className="flex flex-col divide-y border">
          {find.data.map((p) => (
            <li key={p.id}>
              <button type="button" onClick={() => pick(p)} className="flex min-h-11 w-full flex-wrap items-center gap-x-3 px-3 py-2 text-left text-sm hover:bg-muted/50">
                <span className="font-medium">{p.name}</span>
                <span className="text-muted-foreground">{p.list === 'party' ? 'Party' : 'Friends & Family'}</span>
                <MaskedAadhaar value={p.aadhaarMasked} className="text-muted-foreground" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
