import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { ChevronLeft, Fingerprint, KeyRound } from 'lucide-react'
import { signInWithPasskey } from '@/lib/passkey'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Spinner } from '@/components/ui/spinner'
import { AuthLayout } from '@/components/app/auth-layout'
import { ErrorBanner } from '@/components/app/error-banner'
import { SessionEndedNotice } from '@/components/app/session-ended-notice'
import { landingFor, type SignInState } from '@/session/guard'
import { SESSION_ENDED_KEY } from '@/session/session'

export default function LoginPolitician() {
  const navigate = useNavigate()
  const from = (useLocation().state as SignInState) ?? {}
  const qc = useQueryClient()
  const [error, setError] = useState<unknown>(null)
  const [busy, setBusy] = useState(false)

  async function go() {
    setBusy(true)
    setError(null)
    try {
      const session = await signInWithPasskey()
      qc.removeQueries({ queryKey: SESSION_ENDED_KEY })
      qc.setQueryData(['session'], session)
      navigate(landingFor(session.role, from.from), { replace: true })
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout>
      <Card className="w-full shadow-raised [--card-spacing:--spacing(6)]!">
        <CardHeader className="justify-items-center gap-1.5 text-center">
          <span aria-hidden className="mb-2 grid size-14 place-items-center rounded-2xl bg-teal-soft text-teal">
            <Fingerprint className="size-7" />
          </span>
          <CardTitle as="h1" className="text-title">Sign in</CardTitle>
          <CardDescription className="max-w-[18rem]">Use the passkey on this phone. Your fingerprint or face unlocks it.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <SessionEndedNotice show={!!from.ended && !error} />
          <ErrorBanner error={error} />
          <Button size="lg" className="h-12 w-full" onClick={go} disabled={busy}>
            {busy ? <Spinner data-icon="inline-start" /> : <KeyRound data-icon="inline-start" />}
            Sign in with passkey
          </Button>
          <Link
            to="/login"
            className="mx-auto inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ChevronLeft aria-hidden className="size-4" />
            Office staff sign-in
          </Link>
        </CardContent>
      </Card>
    </AuthLayout>
  )
}
