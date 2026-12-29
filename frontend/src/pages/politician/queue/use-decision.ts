import { useRef } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { requests } from '@/api/endpoints'
import { ApiError } from '@/api/client'

export type DecisionKind = 'approve' | 'approve-anyway' | 'reject'

/**
 * One decision on one request. The idempotency key is made once per dialog, so a retry after a dropped
 * connection reuses it and the server cannot approve twice. The queue is refreshed after every outcome,
 * success or conflict, so the screen never keeps showing a request that was decided elsewhere.
 */
export function useDecision(requestId: string, kind: DecisionKind) {
  const qc = useQueryClient()
  const key = useRef(crypto.randomUUID())
  const refresh = () => qc.invalidateQueries({ queryKey: ['queue'] })

  return useMutation({
    mutationFn: async (reason: string) => {
      if (kind === 'approve') return (await requests.approve(requestId, key.current)).letter
      if (kind === 'approve-anyway') return (await requests.approveAnyway(requestId, reason.trim(), key.current)).letter
      await requests.reject(requestId, reason.trim() || undefined)
      return null
    },
    onSuccess: refresh,
    onError: (e) => {
      if (e instanceof ApiError && (e.code === 'QUOTA_EXHAUSTED' || e.code === 'ALREADY_DECIDED')) refresh()
    },
  })
}
