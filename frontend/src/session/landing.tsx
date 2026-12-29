import { Navigate } from 'react-router-dom'
import { Spinner } from '@/components/ui/spinner'
import { HOME } from './guard'
import { useSession } from './session'

/** The app's front door: a signed-in person goes home, everyone else goes to sign in. */
export function Landing() {
  const { session, loading } = useSession()
  if (loading) return <div className="grid min-h-svh place-items-center"><Spinner /></div>
  return <Navigate to={session ? HOME[session.role] : '/login'} replace />
}
