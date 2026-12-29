import { CircleCheck } from 'lucide-react'
import type { Change } from './describe-changes'

/** Shown after a save: each changed setting with what it was and what it is now. */
export function ChangesList({ changes, none }: { changes: Change[]; none: string }) {
  return (
    <div role="status" className="flex flex-col gap-1 text-sm">
      <p className="flex items-center gap-2 font-medium"><CircleCheck className="size-4 text-eligible" />{changes.length ? 'Saved and recorded in the audit log' : none}</p>
      {changes.length > 0 && (
        <ul className="flex flex-col gap-0.5 pl-6">
          {changes.map((c) => (
            <li key={c.label}>{c.label}: <span className="data text-muted-foreground line-through">{c.from}</span> to <span className="data font-medium">{c.to}</span></li>
          ))}
        </ul>
      )}
    </div>
  )
}
