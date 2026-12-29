import { useId, useState } from 'react'
import { CalendarDays, ChevronDown, CircleCheck, CircleX, History, TriangleAlert, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CATEGORY_LABEL, type LorRequest, type QuotaInfo } from '@/api/types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { EligibilityFlag } from '@/components/app/eligibility-flag'
import { MaskedAadhaar } from '@/components/app/masked-aadhaar'
import { formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { DecisionKind } from './use-decision'

/** Why Approve is not offered, if it is not. The server enforces all of this; this only explains it. */
function blocker(r: LorRequest, quota: QuotaInfo): React.ReactNode | null {
  if (r.needsNewDate) return 'The darshan date has passed. Waiting for the PA to confirm a new date.'
  if (quota.limit === 0) return <SettingsNote>The weekly quota is 0.</SettingsNote>
  if (quota.left <= 0) return <SettingsNote>No slots left this week.</SettingsNote>
  return null
}

/** The note and a full-size button to the one screen that can fix it. */
function SettingsNote({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <p>{children}</p>
      <Button variant="outline" className="h-11" render={<Link to="/settings" />}>Change the quota in Settings</Button>
    </div>
  )
}

/**
 * One request as a flat row: name, flag and the two facts the politician scans for (darshan date, companions).
 * Everything else, and the actions, open on tap or click, and on hover where there is a mouse.
 */
export function RequestCard({ request: r, quota, onDecide }: { request: LorRequest; quota: QuotaInfo; onDecide: (kind: DecisionKind) => void }) {
  const [pinned, setPinned] = useState(false)
  const detailsId = useId()
  const notEligible = r.flag === 'not_eligible'
  const eligible = !notEligible
  const FlagIcon = eligible ? CircleCheck : CircleX
  const blocked = blocker(r, quota)
  return (
    <div
      className={cn('group/row border-b transition-colors last:border-b-0', notEligible && 'border-l-2 border-l-ineligible bg-ineligible-soft/30')}
      data-testid="request-card"
      data-flag={r.flag}
    >
      <div className="relative flex min-h-15 items-center gap-2 px-3 py-2.5 transition-colors md:gap-3 md:px-4 hover:bg-muted/60 group-focus-within/row:bg-muted/60">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h3 className="font-medium">
              {/* The whole row is the button: its ::after covers the row so a tap anywhere toggles it. */}
              <button
                type="button"
                aria-expanded={pinned}
                aria-controls={detailsId}
                onClick={() => setPinned((p) => !p)}
                className="-my-3 py-3 text-left outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring/50"
              >
                {r.personName}
              </button>
            </h3>
            {r.carriedOver && <Badge variant="notice"><History data-icon="inline-start" />Carried over</Badge>}
          </div>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs whitespace-nowrap text-muted-foreground md:gap-x-4">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays aria-hidden className="size-3.5" />
              <span className="data">{formatDate(r.darshanDate)}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users aria-hidden className="size-3.5" />
              <span className="data" aria-hidden>+{r.companions}</span>
              <span className="sr-only">{r.companions} {r.companions === 1 ? 'companion' : 'companions'}</span>
            </span>
          </p>
        </div>
        <div className="flex shrink-0 justify-end md:w-32">
          <Badge variant={eligible ? 'eligible' : 'ineligible'}>
            <FlagIcon data-icon="inline-start" />
            {eligible ? 'Eligible' : 'Not eligible'}
          </Badge>
        </div>
        <span className="grid size-6 shrink-0 place-items-center rounded-lg md:size-8 text-muted-foreground transition-colors group-hover/row:bg-card group-focus-within/row:bg-card">
          <ChevronDown
            aria-hidden
            className={cn('size-4 transition-transform delay-100 duration-200 ease-out group-hover/row:rotate-180 group-hover/row:delay-300 group-focus-within/row:rotate-180', pinned && 'rotate-180')}
          />
        </span>
      </div>

      {/* Opens when pinned by a tap, hovered, or when focus is inside (so keyboard users can reach the buttons).
          Hover waits 300 ms before opening (so a mouse passing over rows does not make them jump) and 100 ms before closing. Tap and focus are immediate. */}
      <div
        id={detailsId}
        data-open={pinned}
        className="grid grid-rows-[0fr] transition-[grid-template-rows] delay-100 duration-200 ease-out group-hover/row:grid-rows-[1fr] group-hover/row:delay-300 group-focus-within/row:grid-rows-[1fr] data-[open=true]:grid-rows-[1fr] motion-reduce:transition-none"
      >
        <div className="min-h-0 overflow-hidden">
          <div className="flex flex-col gap-4 px-3 pt-1 pb-4 md:px-4">
            <div className="flex flex-col gap-4 rounded-xl border bg-card p-4">
              <EligibilityFlag hideFlag flag={r.flag} reason={r.reason} newFriendsFamily={r.newFriendsFamily} />

              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm sm:grid-cols-4">
                <div className="col-span-2 flex flex-col gap-0.5 sm:col-span-1"><dt className="text-xs text-muted-foreground">Aadhaar</dt><dd><MaskedAadhaar value={r.aadhaarMasked} /></dd></div>
                <div className="flex flex-col gap-0.5"><dt className="text-xs text-muted-foreground">Category</dt><dd>{CATEGORY_LABEL[r.category]}</dd></div>
                <div className="flex flex-col gap-0.5"><dt className="text-xs text-muted-foreground">Referred by</dt><dd>{r.referredBy || 'Not given'}</dd></div>
                <div className="flex flex-col gap-0.5"><dt className="text-xs text-muted-foreground">Entered</dt><dd className="data">{formatDate(r.enteredAt)}</dd></div>
              </dl>
            </div>

            {blocked && <p className="text-sm text-muted-foreground" role="note">{blocked}</p>}
            {/* DOM order stays Approve then Reject (tab order); on wider screens they sit right-aligned with Approve outermost. */}
            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-row-reverse sm:justify-start">
              {!blocked && (
                <Button className="h-12 sm:h-10 sm:min-w-32" onClick={() => onDecide(notEligible ? 'approve-anyway' : 'approve')}>
                  {notEligible && <TriangleAlert data-icon="inline-start" />}
                  {notEligible ? 'Approve anyway' : 'Approve'}
                </Button>
              )}
              <Button variant="outline" className={cn('h-12 sm:h-10 sm:min-w-24', blocked && 'col-span-2')} onClick={() => onDecide('reject')}>Reject</Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
