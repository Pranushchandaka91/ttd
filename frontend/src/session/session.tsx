import { createContext, use, useState, type ReactNode } from 'react'
import { useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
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

/** Cache key for "the server ended this session while it was in use", so the sign-in screen can say so. */
export const SESSION_ENDED_KEY = ['session-ended']

/**
 * Forgets the session and everything fetched under it. `ended` marks a session the server ended
 * (a 401 mid-use) as opposed to the person signing out.
 * Order matters: update the watched session query first so screens react, then drop everything else.
 * Nothing the person was typing is kept: a draft could hold a full Aadhaar number, which never goes in browser storage.
 */
export function endSession(qc: QueryClient, ended = false) {
  qc.setQueryData(['session'], null)
  qc.removeQueries({ predicate: (q) => q.queryKey[0] !== 'session' })
  if (ended) qc.setQueryData(SESSION_ENDED_KEY, true)
}

/** Called for every failed query and mutation. A 401 while someone is signed in means the session is gone. */
export function endSessionOn401(qc: QueryClient, error: unknown) {
  // With no session cached this is a sign-in attempt or a leftover request: nothing to end.
  if (error instanceof ApiError && error.code === 'UNAUTHENTICATED' && qc.getQueryData(['session'])) endSession(qc, true)
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient()
  const [signOutError, setSignOutError] = useState<unknown>(null)
  const me = useQuery({
    queryKey: ['session'],
    queryFn: async () => {
      try {
        return await auth.me()
      } catch (e) {
        if (e instanceof ApiError && e.code === 'UNAUTHENTICATED') {
          // A session was cached and the server now refuses it: it ended while in use, same as a 401 anywhere else.
          // With none cached this is the first check on load, and being signed out is simply the answer.
          if (qc.getQueryData(['session'])) endSession(qc, true)
          return null
        }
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
    endSession(qc)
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
