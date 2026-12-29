import { cn } from '@/lib/utils'

const MASKED = /^X{4}-X{4}-\d{4}$/

/**
 * The only way an Aadhaar number is drawn on screen. The server sends it masked (XXXX-XXXX-1234).
 * If a full number ever arrives it is never rendered: dev builds throw so the bug is seen at once,
 * production shows a placeholder and shows nothing of the digits.
 */
export function MaskedAadhaar({ value, className }: { value: string; className?: string }) {
  // Allow-list: only the exact masked form is drawn. Anything else, in any format, is never shown.
  if (!MASKED.test(value)) {
    if (import.meta.env.DEV) throw new Error('MaskedAadhaar received an unmasked Aadhaar number')
    return <span className={cn('data text-muted-foreground', className)}>XXXX-XXXX-XXXX</span>
  }
  return <span className={cn('data', className)}>{value}</span>
}
