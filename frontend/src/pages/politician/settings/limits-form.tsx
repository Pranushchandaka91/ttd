import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { TriangleAlert } from 'lucide-react'
import { settings as settingsApi } from '@/api/endpoints'
import { CATEGORIES, CATEGORY_LABEL, type Category, type Settings, type SettingsInput } from '@/api/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Spinner } from '@/components/ui/spinner'
import { ErrorBanner } from '@/components/app/error-banner'
import { NativeSelect } from '@/components/app/native-select'
import { ChangesList } from './changes-list'
import { describeChanges, type Change } from './describe-changes'

const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const
const whole = (v: string) => /^\d+$/.test(v.trim())

/** Quotas, companion limit, reset day and term dates, saved together. `used` is this week's count per category. */
export function LimitsForm({ settings, used, saved, onSaved, onEdit }: {
  settings: Settings; used: Record<Category, number>
  /** Lives in the page, because this form is remounted when the saved settings come back. */
  saved: Change[] | null; onSaved: (changes: Change[]) => void; onEdit: () => void
}) {
  const qc = useQueryClient()
  const [quotas, setQuotas] = useState(() => Object.fromEntries(CATEGORIES.map((c) => [c, String(settings.quotas[c])])) as Record<Category, string>)
  const [companions, setCompanions] = useState(String(settings.companionLimit))
  const [resetDay, setResetDay] = useState<string>(settings.resetDay)
  const [termStart, setTermStart] = useState(settings.termStart)
  const [termEnd, setTermEnd] = useState(settings.termEnd)

  const problems = [
    ...CATEGORIES.filter((c) => !whole(quotas[c])).map((c) => `${CATEGORY_LABEL[c]} quota must be a whole number, zero or more.`),
    ...(whole(companions) ? [] : ['Companions per letter must be a whole number, zero or more.']),
    ...(termStart && termEnd && termEnd > termStart ? [] : ['The term must end after it starts.']),
  ]
  const warnings = CATEGORIES.filter((c) => whole(quotas[c]) && Number(quotas[c]) < used[c])

  const save = useMutation({
    mutationFn: () => {
      const input: SettingsInput = {
        quotas: { party: Number(quotas.party), friends_family: Number(quotas.friends_family), darshan_300: Number(quotas.darshan_300) },
        companionLimit: Number(companions), resetDay: resetDay as SettingsInput['resetDay'], termStart, termEnd,
      }
      return settingsApi.put(input)
    },
    onSuccess: (after) => {
      onSaved(describeChanges(settings, after))
      qc.invalidateQueries({ queryKey: ['settings'] })
      qc.invalidateQueries({ queryKey: ['queue'] })
    },
  })
  const touch = <T,>(set: (v: T) => void) => (v: T) => { set(v); onEdit(); save.reset() }

  return (
    <form className="flex flex-col gap-6" onSubmit={(e) => { e.preventDefault(); if (!problems.length) save.mutate() }}>
      <section className="flex flex-col gap-3" aria-labelledby="quota-h">
        <h2 id="quota-h" className="text-base font-medium">Weekly quota</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {CATEGORIES.map((c) => (
            <div key={c} className="flex flex-col gap-1.5">
              <Label htmlFor={`q-${c}`}>{CATEGORY_LABEL[c]}</Label>
              <Input id={`q-${c}`} className="data h-11" inputMode="numeric" value={quotas[c]}
                onChange={(e) => touch((v: string) => setQuotas((q) => ({ ...q, [c]: v })))(e.target.value)} />
              <p className="text-sm text-muted-foreground">{used[c]} used this week</p>
            </div>
          ))}
        </div>
        {warnings.map((c) => (
          <p key={c} role="alert" className="flex items-start gap-2 text-sm text-notice">
            <TriangleAlert className="mt-0.5 size-4 shrink-0" />
            {CATEGORY_LABEL[c]} is set to {quotas[c]} but {used[c]} are already used this week. Nothing already approved changes, but no more can be approved in this category this week.
          </p>
        ))}
        <p className="text-sm text-muted-foreground">To approve more than the usual number in a week, raise the quota here. The change is recorded in the audit log.</p>
      </section>

      <section className="flex flex-col gap-3 border-t pt-6" aria-labelledby="letter-h">
        <h2 id="letter-h" className="text-base font-medium">Letters and the week</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="companions">Most companions on one letter</Label>
            <Input id="companions" className="data h-11" inputMode="numeric" value={companions} onChange={(e) => touch(setCompanions)(e.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="reset-day">The week starts on</Label>
            <NativeSelect id="reset-day" className="h-11" value={resetDay} onChange={(e) => touch(setResetDay)(e.target.value)}>
              {DAYS.map((d) => <option key={d} value={d}>{d.charAt(0).toUpperCase() + d.slice(1)}</option>)}
            </NativeSelect>
            <p className="text-sm text-muted-foreground">Quotas count again from this day.</p>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-3 border-t pt-6" aria-labelledby="term-h">
        <h2 id="term-h" className="text-base font-medium">Current term</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="term-start">Term starts</Label>
            <Input id="term-start" type="date" className="data h-11" value={termStart} onChange={(e) => touch(setTermStart)(e.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="term-end">Term ends</Label>
            <Input id="term-end" type="date" className="data h-11" value={termEnd} onChange={(e) => touch(setTermEnd)(e.target.value)} />
          </div>
        </div>
      </section>

      {problems.map((p) => <p key={p} role="alert" className="text-sm text-destructive">{p}</p>)}
      <ErrorBanner error={save.error} />
      {saved && <ChangesList changes={saved} none="Nothing changed" />}
      <div>
        <Button type="submit" className="h-11" disabled={save.isPending || problems.length > 0}>
          {save.isPending && <Spinner data-icon="inline-start" />}
          Save changes
        </Button>
      </div>
    </form>
  )
}
