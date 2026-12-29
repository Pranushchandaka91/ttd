import { CATEGORY_LABEL, type QuotaInfo } from '@/api/types'
import { cn } from '@/lib/utils'

/** Signature element: one square per weekly slot, filled when used. Always paired with the number in words. */
export function QuotaCounter({ quota, className }: { quota: QuotaInfo; className?: string }) {
  const { limit, used, left, category } = quota
  const pips = Array.from({ length: Math.max(limit, 0) }, (_, i) => i < used)
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <div className="flex gap-1" aria-hidden="true" data-testid="quota-pips">
        {pips.map((filled, i) => (
          <span key={i} data-filled={filled} className="size-2.5 rounded-[2px] border border-primary data-[filled=true]:bg-primary" />
        ))}
      </div>
      <p className="text-sm">
        <span className="data">{left}</span> of <span className="data">{limit}</span> slots left
        <span className="sr-only"> for {CATEGORY_LABEL[category]} this week</span>
      </p>
    </div>
  )
}
