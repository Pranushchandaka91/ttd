import { CircleCheck, CircleX } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import type { Flag } from '@/api/types'

const NEW_FF = 'New Friends & Family'

/** The flag is never shown without its reason, so the politician never has to guess why. */
export function EligibilityFlag({ flag, reason, newFriendsFamily, hideFlag }: { flag: Flag; reason: string; newFriendsFamily?: boolean; hideFlag?: boolean }) {
  const eligible = flag === 'eligible'
  const Icon = eligible ? CircleCheck : CircleX
  return (
    <div className="flex flex-col gap-1">
      <div className="flex flex-wrap items-center gap-2">
        {/* hideFlag: the caller already shows the Eligible / Not eligible chip next to this. */}
        {!hideFlag && (
          <Badge variant={eligible ? 'eligible' : 'ineligible'}>
            <Icon data-icon="inline-start" />
            {eligible ? 'Eligible' : 'Not eligible'}
          </Badge>
        )}
        {newFriendsFamily && <Badge variant="notice">{NEW_FF}</Badge>}
      </div>
      {/* The "New Friends & Family" badge already says what this reason says. */}
      {!(newFriendsFamily && reason === NEW_FF) && <p className="text-sm text-muted-foreground">{reason}</p>}
    </div>
  )
}
