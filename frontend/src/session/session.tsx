import { createContext, use, useState, type ReactNode } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { auth } from '@/api/endpoints'
import { ApiError } from '@/api/client'
import type { Session } from '@/api/types'

type SessionState = {
  session: Session | null
  loading: boolean
  /** Set when /auth/me failed for a reason other than being signed out (for example the server is down). */
  error: unknown
  /** Set when the last sign-out could not reach the server, so the session may still be active there. */
  signOutError: unknown
  signOut: () => Promise<void>
}

const SessionContext = createContext<SessionState | null>(null)

export function SessionProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient()
  const [signOutError, setSignOutError] = useState<unknown>(null)
  const me = useQuery({
    queryKey: ['session'],
    queryFn: async () => {
      try {
        return await auth.me()
      } catch (e) {
        if (e instanceof ApiError && e.code === 'UNAUTHENTICATED') return null
        throw e
      }
    },
    retry: false,
    staleTime: 60_000,
  })

  const signOut = async () => {
    setSignOutError(null)
    try {
      await auth.logout()
    } catch (e) {
      // Already signed out on the server counts as success. Anything else: say so, and stay signed in.
      if (!(e instanceof ApiError && e.code === 'UNAUTHENTICATED')) {
        setSignOutError(e)
        return
      }
    }
    // Order matters: update the watched session query first so screens react, then drop everything else.
    qc.setQueryData(['session'], null)
    qc.removeQueries({ predicate: (q) => q.queryKey[0] !== 'session' })
  }

  return (
    <SessionContext value={{ session: me.data ?? null, loading: me.isPending, error: me.error, signOutError, signOut }}>
      {children}
    </SessionContext>
  )
}

export function useSession(): SessionState {
  const ctx = use(SessionContext)
  if (!ctx) throw new Error('useSession must be used inside SessionProvider')
  return ctx
}
