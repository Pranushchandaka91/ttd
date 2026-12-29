import { cn } from '@/lib/utils'

/** The product name with one filled slot pip, the same square the quota counters use. `inverse` is for the teal auth panel. */
export function BrandMark({ className, tone = 'default' }: { className?: string; tone?: 'default' | 'inverse' }) {
  const inverse = tone === 'inverse'
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <span aria-hidden className={cn('size-3 rounded-[3px]', inverse ? 'bg-white' : 'bg-teal')} />
      <span className={cn('text-base font-medium', inverse && 'text-white')}>Darshan letters</span>
    </div>
  )
}
