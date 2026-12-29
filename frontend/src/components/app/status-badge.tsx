import { Badge } from '@/components/ui/badge'
import { STATUS_LABEL, type RequestStatus } from '@/api/types'

const VARIANT: Record<RequestStatus, 'secondary' | 'eligible' | 'ineligible' | 'notice' | 'outline' | 'default'> = {
  pending: 'secondary',
  approved: 'eligible',
  issued: 'default',
  cancelled: 'outline',
  rejected: 'ineligible',
  carried_over: 'notice',
}

export function StatusBadge({ status }: { status: RequestStatus }) {
  return <Badge variant={VARIANT[status]}>{STATUS_LABEL[status]}</Badge>
}
