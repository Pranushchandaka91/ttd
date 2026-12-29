import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

/** A plain browser select, styled like Input. Used for short filter lists, where the native phone picker is best. */
export function NativeSelect({ className, ...props }: ComponentProps<'select'>) {
  return (
    <select
      className={cn(
        'h-10 w-full min-w-0 rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40',
        className,
      )}
      {...props}
    />
  )
}
