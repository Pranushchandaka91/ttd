import { useState, type FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { ListName, Person, PersonInput } from '@/api/types'
import { Button } from '@/components/ui/button'
import { DialogFooter } from '@/components/ui/dialog'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { ErrorBanner } from '@/components/app/error-banner'
import { MaskedAadhaar } from '@/components/app/masked-aadhaar'

const ROLES = ['MPP', 'ZPTC', 'MPTC', 'Sarpanch'] as const
type PartyRole = (typeof ROLES)[number]

type Props = {
  list: ListName
  /** Present when editing. The Aadhaar number is then shown masked and only sent if replaced. */
  person?: Person
  submitLabel: string
  /** Sends the person. Receives only what the form collected; the Aadhaar number is left out of an edit unless replaced. */
  save: (input: PersonInput) => Promise<unknown>
  onDone: () => void
  /** Adds a full-size Cancel button. */
  onCancel?: () => void
}

/**
 * The fields for one person on either list. Mounted only while its dialog is open, so closing it forgets
 * everything typed, including the Aadhaar number. A full number is never shown back: an edit shows it masked.
 */
export function PersonForm({ list, person, submitLabel, save, onDone, onCancel }: Props) {
  const qc = useQueryClient()
  const party = list === 'party'
  const [v, setV] = useState({
    name: person?.name ?? '', partyRole: (person?.partyRole ?? '') as PartyRole | '', place: person?.place ?? '',
    relation: person?.relation ?? '', phone: person?.phone ?? '', aadhaar: '',
  })
  const [replacing, setReplacing] = useState(!person)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement>) => setV((p) => ({ ...p, [k]: e.target.value }))

  const send = useMutation({
    mutationFn: () => {
      const aadhaar = v.aadhaar.replace(/[\s-]/g, '')
      const input = {
        name: v.name.trim(), phone: v.phone.replace(/\s/g, ''),
        ...(party ? { partyRole: v.partyRole as PartyRole, place: v.place.trim() } : { relation: v.relation.trim() }),
        ...(replacing ? { aadhaar } : {}),
      }
      return save(input as PersonInput)
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['list'] }); onDone() },
    // The number is forgotten after every send, even a failed one. Ask for it again.
    onError: () => {
      if (!replacing) return
      setV((p) => ({ ...p, aadhaar: '' }))
      setErrors({ aadhaar: 'Enter the Aadhaar number again' })
    },
  })

  function submit(e: FormEvent) {
    e.preventDefault()
    const found: Record<string, string> = {}
    if (v.name.trim().length < 2) found.name = 'Enter the name'
    if (party && !v.partyRole) found.partyRole = 'Choose a role'
    if (party && !v.place.trim()) found.place = 'Enter the mandal or village'
    if (!/^[6-9]\d{9}$/.test(v.phone.replace(/\s/g, ''))) found.phone = 'Enter a 10-digit mobile number'
    if (replacing && !/^\d{12}$/.test(v.aadhaar.replace(/[\s-]/g, ''))) found.aadhaar = 'Aadhaar must be 12 digits'
    setErrors(found)
    if (Object.keys(found).length === 0) send.mutate()
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <FieldGroup>
        <Field data-invalid={!!errors.name || undefined}>
          <FieldLabel htmlFor="s-name">Name</FieldLabel>
          <Input id="s-name" className="h-11" value={v.name} onChange={set('name')} autoComplete="off" aria-invalid={!!errors.name || undefined} />
          {errors.name && <FieldError>{errors.name}</FieldError>}
        </Field>
        {party ? (
          <>
            <FieldSet>
              <FieldLegend variant="label">Role</FieldLegend>
              <ToggleGroup value={v.partyRole ? [v.partyRole] : []} onValueChange={(n) => setV((p) => ({ ...p, partyRole: (n[0] as PartyRole) ?? '' }))} variant="outline" aria-label="Role">
                {ROLES.map((r) => <ToggleGroupItem key={r} value={r} className="h-11">{r}</ToggleGroupItem>)}
              </ToggleGroup>
              {errors.partyRole && <FieldError>{errors.partyRole}</FieldError>}
            </FieldSet>
            <Field data-invalid={!!errors.place || undefined}>
              <FieldLabel htmlFor="s-place">Mandal or village</FieldLabel>
              <Input id="s-place" className="h-11" value={v.place} onChange={set('place')} aria-invalid={!!errors.place || undefined} />
              {errors.place && <FieldError>{errors.place}</FieldError>}
            </Field>
          </>
        ) : (
          <Field>
            <FieldLabel htmlFor="s-relation">Relation</FieldLabel>
            <Input id="s-relation" className="h-11" value={v.relation} onChange={set('relation')} autoComplete="off" />
          </Field>
        )}
        <Field data-invalid={!!errors.phone || undefined}>
          <FieldLabel htmlFor="s-phone">Phone</FieldLabel>
          <Input id="s-phone" type="tel" inputMode="tel" className="data h-11" value={v.phone} onChange={set('phone')} autoComplete="off" aria-invalid={!!errors.phone || undefined} />
          {errors.phone && <FieldError>{errors.phone}</FieldError>}
        </Field>
        {replacing ? (
          <Field data-invalid={!!errors.aadhaar || undefined}>
            <FieldLabel htmlFor="s-aadhaar">Aadhaar number</FieldLabel>
            <Input id="s-aadhaar" type="password" inputMode="numeric" className="data h-11" value={v.aadhaar} onChange={set('aadhaar')} autoComplete="off" aria-invalid={!!errors.aadhaar || undefined} />
            <FieldDescription>Hidden as you type. It is sent securely and never shown again.</FieldDescription>
            {errors.aadhaar && <FieldError>{errors.aadhaar}</FieldError>}
            {person && <Button type="button" variant="ghost" className="h-11 self-start" onClick={() => { setReplacing(false); setV((p) => ({ ...p, aadhaar: '' })); setErrors((e) => ({ ...e, aadhaar: '' })) }}>Keep the current number</Button>}
          </Field>
        ) : (
          <Field>
            <FieldLabel>Aadhaar number</FieldLabel>
            <div className="flex flex-wrap items-center gap-3">
              <MaskedAadhaar value={person!.aadhaarMasked} />
              <Button type="button" variant="outline" className="h-11" onClick={() => setReplacing(true)}>Replace Aadhaar number</Button>
            </div>
            <FieldDescription>The full number is never shown. Replace it only if it was entered wrongly.</FieldDescription>
          </Field>
        )}
      </FieldGroup>
      <ErrorBanner error={send.error} />
      <DialogFooter>
        {onCancel && <Button type="button" variant="outline" className="h-11" onClick={onCancel} disabled={send.isPending}>Cancel</Button>}
        <Button type="submit" className="h-11" disabled={send.isPending}>
          {send.isPending && <Spinner data-icon="inline-start" />}
          {submitLabel}
        </Button>
      </DialogFooter>
    </form>
  )
}
