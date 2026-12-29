import type { ChangeEvent } from 'react'
import { CATEGORIES, CATEGORY_LABEL, type Category } from '@/api/types'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import type { FormErrors, FormValues } from '@/lib/request-form'

type Props = {
  values: FormValues
  errors: FormErrors
  /** Name of a person already chosen from search, if any. */
  personLabel?: string
  onChange: (patch: Partial<FormValues>) => void
}

export function RequestFields({ values: v, errors, personLabel, onChange }: Props) {
  const text = (key: keyof FormValues) => (e: ChangeEvent<HTMLInputElement>) => onChange({ [key]: e.target.value })
  const invalid = (key: keyof FormValues) => ({ 'aria-invalid': !!errors[key] || undefined })
  const err = (key: keyof FormValues) => errors[key] && <FieldError>{errors[key]}</FieldError>

  return (
    <>
    <Card>
      <CardHeader><CardTitle>Person</CardTitle><CardDescription>Who the letter is for.</CardDescription></CardHeader>
      <CardContent>
    <FieldGroup>
      <FieldSet>
        <FieldLegend variant="label">Category</FieldLegend>
        <ToggleGroup
          value={[v.category]}
          onValueChange={(next) => next[0] && onChange({ category: next[0] as Category })}
          variant="outline" aria-label="Category"
        >
          {CATEGORIES.map((c) => <ToggleGroupItem key={c} value={c}>{CATEGORY_LABEL[c]}</ToggleGroupItem>)}
        </ToggleGroup>
      </FieldSet>

      {v.personId ? (
        <Field>
          <FieldLabel>Person</FieldLabel>
          <p className="text-sm">
            <span className="font-medium">{personLabel ?? 'Selected from the list'}</span>
            <button type="button" className="ml-3 text-sm underline underline-offset-4 hover:text-muted-foreground"
              onClick={() => onChange({ personId: '' })}>Enter someone else</button>
          </p>
        </Field>
      ) : (
        <FieldSet>
          <FieldLegend variant="label">Name and Aadhaar number</FieldLegend>
          <FieldGroup>
            <Field data-invalid={!!errors.name || undefined}>
              <FieldLabel htmlFor="name">Name</FieldLabel>
              <Input id="name" value={v.name} onChange={text('name')} autoComplete="off" {...invalid('name')} />
              {err('name')}
            </Field>
            <Field data-invalid={!!errors.aadhaar || undefined}>
              <FieldLabel htmlFor="aadhaar">Aadhaar number</FieldLabel>
              {/* Masked as typed, so it is never readable on screen, and never stored by the browser. */}
              <Input id="aadhaar" type="password" inputMode="numeric" autoComplete="off" className="data"
                value={v.aadhaar} onChange={text('aadhaar')} {...invalid('aadhaar')} />
              <FieldDescription>Hidden as you type. It is sent securely and never shown again.</FieldDescription>
              {err('aadhaar')}
            </Field>
            {v.category === 'friends_family' && (
              <Field>
                <FieldLabel htmlFor="relation">Relation (optional)</FieldLabel>
                <Input id="relation" value={v.relation} onChange={text('relation')} />
              </Field>
            )}
          </FieldGroup>
        </FieldSet>
      )}

    </FieldGroup>
      </CardContent>
    </Card>

    <Card>
      <CardHeader><CardTitle>Visit</CardTitle><CardDescription>Contact, dates and the kind of darshan.</CardDescription></CardHeader>
      <CardContent>
    <FieldGroup>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field data-invalid={!!errors.cellNumber || undefined}>
          <FieldLabel htmlFor="cell">Cell number</FieldLabel>
          <Input id="cell" type="tel" inputMode="tel" autoComplete="off" className="data"
            value={v.cellNumber} onChange={text('cellNumber')} {...invalid('cellNumber')} />
          {err('cellNumber')}
        </Field>
        <Field data-invalid={!!errors.companions || undefined}>
          <FieldLabel htmlFor="companions">Companions</FieldLabel>
          <Input id="companions" type="number" min={0} inputMode="numeric" className="data"
            value={v.companions} onChange={text('companions')} {...invalid('companions')} />
          <FieldDescription>A number only. No names are needed.</FieldDescription>
          {err('companions')}
        </Field>
        <Field data-invalid={!!errors.darshanDate || undefined}>
          <FieldLabel htmlFor="darshan">Darshan date</FieldLabel>
          <Input id="darshan" type="date" className="data" value={v.darshanDate} onChange={text('darshanDate')} {...invalid('darshanDate')} />
          {err('darshanDate')}
        </Field>
        <Field>
          <FieldLabel htmlFor="protocol">Protocol date (optional)</FieldLabel>
          {/* DEFAULT pending client answer X5: protocol date is optional and separate from the darshan date. */}
          <Input id="protocol" type="date" className="data" value={v.protocolDate} onChange={text('protocolDate')} />
        </Field>
        {/* DEFAULT pending client answer X6: accommodation dates are optional. */}
        <Field>
          <FieldLabel htmlFor="acc-from">Accommodation from (optional)</FieldLabel>
          <Input id="acc-from" type="date" className="data" value={v.accommodationFrom} onChange={text('accommodationFrom')} />
        </Field>
        <Field data-invalid={!!errors.accommodationTo || undefined}>
          <FieldLabel htmlFor="acc-to">Accommodation to (optional)</FieldLabel>
          <Input id="acc-to" type="date" className="data" value={v.accommodationTo} onChange={text('accommodationTo')} {...invalid('accommodationTo')} />
          {err('accommodationTo')}
        </Field>
      </div>

      <FieldSet>
        {/* DEFAULT pending client answer Q7: two darshan types, VIP break darshanam and archana. */}
        <FieldLegend variant="label">Darshan type</FieldLegend>
        <ToggleGroup
          value={v.darshanType ? [v.darshanType] : []}
          onValueChange={(next) => onChange({ darshanType: (next[0] as FormValues['darshanType']) ?? '' })}
          variant="outline" aria-label="Darshan type"
        >
          <ToggleGroupItem value="vip_break">VIP break darshanam</ToggleGroupItem>
          <ToggleGroupItem value="archana">Archana</ToggleGroupItem>
        </ToggleGroup>
        {err('darshanType')}
      </FieldSet>

      <Field>
        <FieldLabel htmlFor="referred">Referred by (optional)</FieldLabel>
        {/* DEFAULT pending client answer X4: referred by is free text. */}
        <Input id="referred" value={v.referredBy} onChange={text('referredBy')} />
      </Field>
    </FieldGroup>
      </CardContent>
    </Card>
    </>
  )
}
