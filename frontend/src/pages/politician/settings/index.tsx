import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { requests, settings } from '@/api/endpoints'
import { CATEGORIES, type Category } from '@/api/types'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ErrorBanner } from '@/components/app/error-banner'
import { PageHeader } from '@/components/app/page-header'
import type { Change } from './describe-changes'
import { ImageUpload } from './image-upload'
import { LimitsForm } from './limits-form'
import { NewTerm } from './new-term'

export default function SettingsPage() {
  const current = useQuery({ queryKey: ['settings'], queryFn: settings.get })
  const queue = useQuery({ queryKey: ['queue'], queryFn: requests.queue })
  const [saved, setSaved] = useState<Change[] | null>(null)

  if (current.isPending) return <div role="status" aria-label="Loading settings" className="flex flex-col gap-3"><Skeleton className="h-8 w-40" /><Skeleton className="h-40" /></div>
  if (!current.data) {
    return (
      <div className="flex flex-col gap-3">
        <ErrorBanner error={current.error} />
        <Button variant="outline" className="h-11 self-start" onClick={() => current.refetch()}>Try again</Button>
      </div>
    )
  }
  const s = current.data
  // If the queue cannot load, every count shows 0 and no warning appears, which is the safe way to be wrong.
  const used = Object.fromEntries(CATEGORIES.map((c) => [c, queue.data?.groups.find((g) => g.category === c)?.quota.used ?? 0])) as Record<Category, number>

  return (
    <div className="flex max-w-2xl flex-col gap-8">
      <PageHeader title="Settings" description="Changes apply straight away and every one is recorded in the audit log." />
      {/* Keyed on the fields the form edits only, so an upload (which changes other settings) does not wipe unsaved edits. */}
      <LimitsForm key={JSON.stringify([s.quotas, s.companionLimit, s.resetDay, s.termStart, s.termEnd])} settings={s} used={used} saved={saved} onSaved={setSaved} onEdit={() => setSaved(null)} />

      <section className="flex flex-col gap-6 border-t pt-6" aria-labelledby="images-h">
        <h2 id="images-h" className="text-base font-medium">Letterhead and signature</h2>
        <ImageUpload kind="letterhead" label="Letterhead image" hasFile={!!s.hasLetterhead} help="Use a fake image until launch." />
        <ImageUpload kind="signature" label="Signature image" hasFile={!!s.hasSignature} help="The real signature is loaded at launch, never before. It is never shown again after upload." />
      </section>

      <NewTerm />
    </div>
  )
}
