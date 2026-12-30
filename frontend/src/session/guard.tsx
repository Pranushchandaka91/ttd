import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { Spinner } from '@/components/ui/spinner'
import { ErrorBanner } from '@/components/app/error-banner'
import type { Role } from '@/api/types'
import NotAllowed from '@/pages/not-allowed'
import { NAV } from '@/components/layout/nav'
import { SESSION_ENDED_KEY, useSession } from './session'

export const HOME: Record<Role, string> = { pa: '/pa/new', politician: '/queue' }
export const LOGIN: Record<Role, string> = { pa: '/login', politician: '/login/politician' }

/** What the sign-in screens receive from RequireRole in the router state. */
export type SignInState = { from?: string; ended?: boolean } | null

/** Where to go after signing in: back to the screen they were on if it is one of their own screens, else home. */
export function landingFor(role: Role, from: unknown): string {
  return typeof from === 'string' && NAV[role].some((n) => n.to === from) ? from : HOME[role]
}

/**
 * Keeps the wrong role off a screen. This is a courtesy: the server refuses the request anyway, and
 * a 403 from any call shows the error banner and a 401 ends the session (see endSessionOn401). Never rely on this for protection.
 */
export function RequireRole({ role, children }: { role: Role; children: ReactNode }) {
  const { session, loading, error } = useSession()
  const location = useLocation()
  const qc = useQueryClient()
  if (loading) return <div className="grid min-h-svh place-items-center"><Spinner /></div>
  if (error) return <div className="mx-auto max-w-lg p-6"><ErrorBanner error={error} /></div>
  if (!session) {
    const state: SignInState = { from: location.pathname, ended: qc.getQueryData(SESSION_ENDED_KEY) === true }
    return <Navigate to={LOGIN[role]} replace state={state} />
  }
  // Signed in as the other role: say so, rather than quietly sending them somewhere else.
  if (session.role !== role) return <NotAllowed homePath={HOME[session.role]} />
  return children
}
