import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { CircleCheck } from 'lucide-react'
import { requests } from '@/api/endpoints'
import type { EligibilityResult, LorRequest } from '@/api/types'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button, buttonVariants } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { ErrorBanner } from '@/components/app/error-banner'
import { PageHeader } from '@/components/app/page-header'
import { EMPTY, toInput, validate, type FormErrors, type FormValues } from '@/lib/request-form'
import { takePrefill } from '@/lib/prefill'
import { formatDate } from '@/lib/format'
import { useBasePath } from '@/lib/use-base-path'
import { EligibilityPanel } from './eligibility-panel'
import { RequestFields } from './request-fields'

function initial(): { values: FormValues; label?: string } {
  const p = takePrefill()
  if (!p) return { values: EMPTY }
  return {
    label: p.personLabel,
    values: { ...EMPTY, personId: p.personId ?? '', name: p.name ?? '', aadhaar: p.aadhaar ?? '', cellNumber: p.cellNumber ?? '', category: p.category ?? EMPTY.category },
  }
}

export default function NewRequestPage() {
  const qc = useQueryClient()
  const base = useBasePath()
  const [start] = useState(initial)
  const [values, setValues] = useState<FormValues>(start.values)
  const [errors, setErrors] = useState<FormErrors>({})
  const [result, setResult] = useState<EligibilityResult | null>(null)
  const [submitted, setSubmitted] = useState<LorRequest | null>(null)

  const change = (patch: Partial<FormValues>) => {
    setValues((v) => ({ ...v, ...patch }))
    setResult(null) // any edit makes the earlier result stale
  }

  const check = useMutation({ mutationFn: () => requests.check(toInput(values)), onSuccess: setResult })
  const submit = useMutation({
    mutationFn: () => requests.submit(toInput(values)),
    onSuccess: (r) => {
      // Forget everything typed, including any Aadhaar number.
      setValues(EMPTY); setResult(null); setSubmitted(r)
      qc.invalidateQueries({ queryKey: ['history'] })
    },
  })

  function onCheck(e: FormEvent) {
    e.preventDefault()
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length === 0) check.mutate()
  }

  if (submitted) {
    return (
      <div className="flex max-w-xl flex-col gap-4">
        <PageHeader title="New request" />
        <Alert role="status">
          <CircleCheck />
          <AlertTitle>Request sent to the politician</AlertTitle>
          <AlertDescription>
            {submitted.personName} for {formatDate(submitted.darshanDate)}.
            {submitted.flag === 'not_eligible' && ` It is flagged Not eligible: ${submitted.reason}.`} It is Pending until the politician decides.
          </AlertDescription>
        </Alert>
        <div className="flex gap-2">
          <Button onClick={() => setSubmitted(null)}>Enter another request</Button>
          <Link to={`${base}/history`} className={buttonVariants({ variant: 'outline' })}>View history</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="flex flex-col gap-6">
        <PageHeader title="New request" description="Check eligibility first. You can still send a request that is Not eligible; the politician decides." />
        <form onSubmit={onCheck} noValidate className="flex flex-col gap-6">
          <RequestFields values={values} errors={errors} personLabel={start.label} onChange={change} />
          <ErrorBanner error={check.error} />
          <div>
            <Button type="submit" disabled={check.isPending}>
              {check.isPending && <Spinner data-icon="inline-start" />}
              Check eligibility
            </Button>
          </div>
        </form>
      </div>
      {result && (
        <aside className="flex flex-col gap-4 lg:pt-24" aria-label="Eligibility result">
          <EligibilityPanel result={result} />
          <ErrorBanner error={submit.error} />
          <Button onClick={() => submit.mutate()} disabled={submit.isPending}>
            {submit.isPending && <Spinner data-icon="inline-start" />}
            {result.flag === 'not_eligible' ? 'Submit as Not eligible' : 'Submit request'}
          </Button>
        </aside>
      )}
    </div>
  )
}
