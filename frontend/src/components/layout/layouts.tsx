import { Outlet } from 'react-router-dom'
import type { Role } from '@/api/types'
import { ErrorBanner } from '@/components/app/error-banner'
import { useSession } from '@/session/session'
import { AppShell } from './app-shell'

export function AppLayout({ role }: { role: Role }) {
  const { session, signOut, signOutError } = useSession()
  return (
    <AppShell role={role} name={session?.displayName ?? ''} onSignOut={signOut}>
      {signOutError ? <div className="mb-4"><ErrorBanner error={signOutError} /></div> : null}
      <Outlet />
    </AppShell>
  )
}
