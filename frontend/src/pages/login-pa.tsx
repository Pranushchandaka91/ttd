import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { auth } from '@/api/endpoints'
import { ApiError } from '@/api/client'
import { ChevronRight, Eye, EyeOff, KeyRound, Lock, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'
import { Spinner } from '@/components/ui/spinner'
import { AuthLayout } from '@/components/app/auth-layout'
import { ErrorBanner } from '@/components/app/error-banner'
import { SessionEndedNotice } from '@/components/app/session-ended-notice'
import { landingFor, type SignInState } from '@/session/guard'
import { SESSION_ENDED_KEY } from '@/session/session'

/** Step 1 password, step 2 authenticator code. No sign-up and no "forgot password": the politician's office resets accounts. */
export default function LoginPa() {
  const navigate = useNavigate()
  const from = (useLocation().state as SignInState) ?? {}
  const qc = useQueryClient()
  const [challengeId, setChallengeId] = useState<string | null>(null)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState<unknown>(null)
  const [busy, setBusy] = useState(false)
  const [reveal, setReveal] = useState(false)

  function restart(clearError = true) {
    setChallengeId(null)
    setCode('')
    setPassword('')
    if (clearError) setError(null)
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      if (!challengeId) {
        setChallengeId((await auth.paLogin(username, password)).challengeId)
        setPassword('')
      } else {
        const session = await auth.paVerify(challengeId, code)
        qc.removeQueries({ queryKey: SESSION_ENDED_KEY })
        qc.setQueryData(['session'], session)
        navigate(landingFor(session.role, from.from), { replace: true })
      }
    } catch (err) {
      setError(err)
      if (challengeId) setCode('')
      // A refused or expired challenge cannot be retried, so go back to step one instead of leaving the form stuck.
      if (err instanceof ApiError && err.code === 'TOO_MANY_ATTEMPTS') restart(false)
    } finally {
      setBusy(false)
    }
  }

  // Marks the field(s) red when the server refused them. A dropped connection or a lock-out is not the fields' fault.
  const refused = error instanceof ApiError && error.code !== 'NETWORK' && error.code !== 'TOO_MANY_ATTEMPTS'

  return (
    <AuthLayout>
      <Card className="w-full shadow-raised [--card-spacing:--spacing(6)]!">
        <form onSubmit={submit} noValidate className="flex flex-col gap-(--card-spacing)">
          <CardHeader className="gap-1.5">
            <p className="text-xs text-muted-foreground">{challengeId ? 'Step 2 of 2' : 'Step 1 of 2'}</p>
            <CardTitle as="h1" className="text-title">{challengeId ? 'Enter your code' : 'Sign in'}</CardTitle>
            <CardDescription>
              {challengeId
                ? <>Open your authenticator app and type the 6-digit code for <span className="data text-foreground">{username}</span>.</>
                : 'Use the username and password the office gave you.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <SessionEndedNotice show={!!from.ended && !error} />
            <ErrorBanner error={error} titles={{ UNAUTHENTICATED: 'Could not sign in' }} />
            <FieldGroup className="gap-4">
              {challengeId ? (
                <Field>
                  <FieldLabel htmlFor="code">Authenticator code</FieldLabel>
                  <Input id="code" className="data h-12 text-center text-xl tracking-[0.5em]" inputMode="numeric" autoComplete="one-time-code" maxLength={6}
                    autoFocus required value={code} aria-invalid={refused || undefined} placeholder="••••••"
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} />
                </Field>
              ) : (
                <>
                  <Field>
                    <FieldLabel htmlFor="username">Username</FieldLabel>
                    <InputGroup>
                      <InputGroupAddon><User aria-hidden /></InputGroupAddon>
                      <InputGroupInput id="username" autoComplete="username" autoFocus required value={username}
                        aria-invalid={refused || undefined} onChange={(e) => setUsername(e.target.value)} />
                    </InputGroup>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="password">Password</FieldLabel>
                    <InputGroup>
                      <InputGroupAddon><Lock aria-hidden /></InputGroupAddon>
                      <InputGroupInput id="password" type={reveal ? 'text' : 'password'} autoComplete="current-password" required value={password}
                        aria-invalid={refused || undefined} onChange={(e) => setPassword(e.target.value)} />
                      <InputGroupAddon align="inline-end">
                        <InputGroupButton size="icon-sm" aria-label="Show characters" aria-pressed={reveal} onClick={() => setReveal((r) => !r)}>
                          {reveal ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
                        </InputGroupButton>
                      </InputGroupAddon>
                    </InputGroup>
                  </Field>
                </>
              )}
            </FieldGroup>
            <div className="flex flex-col gap-2">
              <Button type="submit" size="lg" className="w-full" disabled={busy || (challengeId ? code.length !== 6 : !username || !password)}>
                {busy && <Spinner data-icon="inline-start" />}
                {challengeId ? 'Verify' : 'Continue'}
              </Button>
              {challengeId && <Button type="button" variant="ghost" size="lg" className="w-full" onClick={() => restart()}>Start again</Button>}
            </div>
          </CardContent>
          {!challengeId && (
            <CardFooter>
              <Link
                to="/login/politician"
                aria-label="Politician sign-in"
                aria-describedby="politician-hint"
                className="group flex w-full items-center gap-3 rounded-xl border bg-card p-3 text-left shadow-subtle transition-colors outline-none hover:border-hairline-strong hover:bg-muted focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-teal/20"
              >
                <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-lg bg-teal-soft text-teal"><KeyRound className="size-4" /></span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-sm font-medium">Politician sign-in</span>
                  <span id="politician-hint" className="text-xs text-muted-foreground">Use the passkey on your phone</span>
                </span>
                <ChevronRight aria-hidden className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
              </Link>
            </CardFooter>
          )}
        </form>
      </Card>
    </AuthLayout>
  )
}
