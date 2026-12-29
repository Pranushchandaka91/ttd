import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { Spinner } from '@/components/ui/spinner'
import { ErrorBanner } from '@/components/app/error-banner'
import type { Role } from '@/api/types'
import NotAllowed from '@/pages/not-allowed'
import { useSession } from './session'

export const HOME: Record<Role, string> = { pa: '/pa/new', politician: '/queue' }
export const LOGIN: Record<Role, string> = { pa: '/login', politician: '/login/politician' }

/**
 * Keeps the wrong role off a screen. This is a courtesy: the server refuses the request anyway, and
 * a 401/403 from any call still lands in the error banner. Never rely on this for protection.
 */
export function RequireRole({ role, children }: { role: Role; children: ReactNode }) {
  const { session, loading, error } = useSession()
  const location = useLocation()
  if (loading) return <div className="grid min-h-svh place-items-center"><Spinner /></div>
  if (error) return <div className="mx-auto max-w-lg p-6"><ErrorBanner error={error} /></div>
  if (!session) return <Navigate to={LOGIN[role]} replace state={{ from: location.pathname }} />
  // Signed in as the other role: say so, rather than quietly sending them somewhere else.
  if (session.role !== role) return <NotAllowed homePath={HOME[session.role]} />
  return children
}
