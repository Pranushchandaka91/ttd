import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App, { createQueryClient } from './App'
import { getDb } from '@/mocks/db'
import { ApiError } from '@/api/client'
import { SESSION_ENDED_KEY } from '@/session/session'

// jsdom has no WebAuthn, so the browser prompt is skipped and the mock server signs the politician in.
vi.mock('@/lib/passkey', async () => {
  const { auth } = await import('@/api/endpoints')
  return { signInWithPasskey: () => auth.passkeyVerify({ mock: true }) }
})

beforeEach(() => window.history.pushState({}, '', '/'))

describe('App routing and sign-in', () => {
  it('sends a signed-out visitor to the PA sign-in', async () => {
    getDb().session.role = null
    render(<App queryClient={createQueryClient()} />)
    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
    expect(screen.getByLabelText('Password')).toBeInTheDocument()
  })

  it('PA signs in with password then authenticator code and lands on New request', async () => {
    getDb().session.role = null
    const user = userEvent.setup()
    render(<App queryClient={createQueryClient()} />)
    await user.type(await screen.findByLabelText('Username'), 'pa')
    await user.type(screen.getByLabelText('Password'), 'demo-password')
    await user.click(screen.getByRole('button', { name: 'Continue' }))
    await user.type(await screen.findByLabelText('Authenticator code'), '123456')
    await user.click(screen.getByRole('button', { name: 'Verify' }))
    expect(await screen.findByRole('navigation', { name: 'Main' })).toHaveTextContent('New request')
    expect(window.location.pathname).toBe('/pa/new')
  })

  it('shows the server message for a wrong password and stays on step one', async () => {
    getDb().session.role = null
    const user = userEvent.setup()
    render(<App queryClient={createQueryClient()} />)
    await user.type(await screen.findByLabelText('Username'), 'pa')
    await user.type(screen.getByLabelText('Password'), 'wrong')
    await user.click(screen.getByRole('button', { name: 'Continue' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Sign-in failed.')
    expect(screen.queryByLabelText('Authenticator code')).not.toBeInTheDocument()
  })
})

describe('sign out', () => {
  it('returns to the sign-in screen and forgets the old session', async () => {
    getDb().session.role = 'pa'
    window.history.pushState({}, '', '/pa/new')
    const user = userEvent.setup()
    render(<App queryClient={createQueryClient()} />)
    await user.click(await screen.findByRole('button', { name: 'Sign out' }))
    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Main' })).not.toBeInTheDocument()
  })

  it('the politician can sign out too', async () => {
    getDb().session.role = 'politician'
    window.history.pushState({}, '', '/queue')
    const user = userEvent.setup()
    render(<App queryClient={createQueryClient()} />)
    await user.click(await screen.findByRole('button', { name: 'Sign out' }))
    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
  })

  it('"/" sends a signed-in PA home', async () => {
    getDb().session.role = 'pa'
    render(<App queryClient={createQueryClient()} />)
    expect(await screen.findByRole('navigation', { name: 'Main' })).toHaveTextContent('New request')
    expect(window.location.pathname).toBe('/pa/new')
  })

  it('the PA sign-in links to the politician sign-in and can start again after step one', async () => {
    getDb().session.role = null
    window.history.pushState({}, '', '/login')
    const user = userEvent.setup()
    render(<App queryClient={createQueryClient()} />)
    expect(await screen.findByRole('link', { name: 'Politician sign-in' })).toHaveAttribute('href', '/login/politician')
    await user.type(screen.getByLabelText('Username'), 'pa')
    await user.type(screen.getByLabelText('Password'), 'demo-password')
    await user.click(screen.getByRole('button', { name: 'Continue' }))
    await user.click(await screen.findByRole('button', { name: 'Start again' }))
    expect(screen.getByLabelText('Username')).toBeInTheDocument()
  })
})

describe('a session that ends while someone is working', () => {
  const ended = () => screen.findByText('Your session ended')

  it('sends the PA to sign-in with a notice, then back to the screen they were on', async () => {
    getDb().session.role = 'pa'
    window.history.pushState({}, '', '/pa/new')
    const user = userEvent.setup()
    render(<App queryClient={createQueryClient()} />)
    const nav = await screen.findByRole('navigation', { name: 'Main' })
    getDb().session.role = null // the server ends the session; the app is not told
    await user.click(within(nav).getByRole('link', { name: 'Approved' }))
    expect(await ended()).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Main' })).not.toBeInTheDocument()

    await user.type(screen.getByLabelText('Username'), 'pa')
    await user.type(screen.getByLabelText('Password'), 'demo-password')
    await user.click(screen.getByRole('button', { name: 'Continue' }))
    await user.type(await screen.findByLabelText('Authenticator code'), '123456')
    await user.click(screen.getByRole('button', { name: 'Verify' }))
    expect(await screen.findByRole('heading', { name: 'Approved' })).toBeInTheDocument()
    expect(window.location.pathname).toBe('/pa/approved')
    expect(screen.queryByText('Your session ended')).not.toBeInTheDocument()
  })

  it('sends the politician to the passkey sign-in, then back to the screen they were on', async () => {
    getDb().session.role = 'politician'
    window.history.pushState({}, '', '/queue')
    const user = userEvent.setup()
    render(<App queryClient={createQueryClient()} />)
    const nav = await screen.findByRole('navigation', { name: 'Main' })
    getDb().session.role = null
    await user.click(within(nav).getByRole('link', { name: 'History' }))
    expect(await ended()).toBeInTheDocument()
    expect(window.location.pathname).toBe('/login/politician')
    await user.click(screen.getByRole('button', { name: 'Sign in with passkey' }))
    expect(await screen.findByRole('heading', { name: 'History' })).toBeInTheDocument()
    expect(window.location.pathname).toBe('/history')
  })

  it('ends the session on a failed mutation too, and forgets what was fetched', async () => {
    const qc = createQueryClient()
    qc.setQueryData(['session'], { userId: 'u1', role: 'pa', displayName: 'Test PA' })
    qc.setQueryData(['queue'], { groups: [] })
    await qc.getMutationCache().build(qc, { mutationFn: async () => { throw new ApiError('UNAUTHENTICATED', 'Sign in to continue.', 401) } }).execute(undefined).catch(() => {})
    expect(qc.getQueryData(['session'])).toBeNull()
    expect(qc.getQueryData(['queue'])).toBeUndefined()
    expect(qc.getQueryData(SESSION_ENDED_KEY)).toBe(true)
  })

  it('treats a refused session check as an ended session too: cache cleared, notice shown', async () => {
    getDb().session.role = 'politician'
    window.history.pushState({}, '', '/queue')
    const qc = createQueryClient()
    render(<App queryClient={qc} />)
    await screen.findByRole('navigation', { name: 'Main' })
    expect(qc.getQueryData(['queue'])).toBeDefined()
    getDb().session.role = null // for example the laptop was asleep and the session expired
    await act(() => qc.refetchQueries({ queryKey: ['session'] }))
    expect(await ended()).toBeInTheDocument()
    expect(qc.getQueryData(['queue'])).toBeUndefined()
    expect(window.location.pathname).toBe('/login/politician')
  })

  it('on first load a refused session check is just being signed out, with no notice', async () => {
    getDb().session.role = null
    window.history.pushState({}, '', '/queue')
    render(<App queryClient={createQueryClient()} />)
    expect(await screen.findByRole('button', { name: 'Sign in with passkey' })).toBeInTheDocument()
    expect(screen.queryByText('Your session ended')).not.toBeInTheDocument()
  })

  it('does not end the session on a 403', async () => {
    const qc = createQueryClient()
    const session = { userId: 'u1', role: 'pa', displayName: 'Test PA' }
    qc.setQueryData(['session'], session)
    await qc.fetchQuery({ queryKey: ['x'], queryFn: async () => { throw new ApiError('FORBIDDEN', 'You are not allowed to do this.', 403) } }).catch(() => {})
    expect(qc.getQueryData(['session'])).toEqual(session)
    expect(qc.getQueryData(SESSION_ENDED_KEY)).toBeUndefined()
  })

  it('treats a 401 with no session as a failed sign-in, not an ended session', async () => {
    const qc = createQueryClient()
    qc.setQueryData(['session'], null)
    await qc.fetchQuery({ queryKey: ['x'], queryFn: async () => { throw new ApiError('UNAUTHENTICATED', 'Sign-in failed.', 401) } }).catch(() => {})
    expect(qc.getQueryData(SESSION_ENDED_KEY)).toBeUndefined()
  })

  it('a wrong password shows the sign-in error and no ended-session notice', async () => {
    getDb().session.role = null
    const user = userEvent.setup()
    render(<App queryClient={createQueryClient()} />)
    await user.type(await screen.findByLabelText('Username'), 'pa')
    await user.type(screen.getByLabelText('Password'), 'wrong')
    await user.click(screen.getByRole('button', { name: 'Continue' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Sign-in failed.')
    expect(screen.queryByText('Your session ended')).not.toBeInTheDocument()
  })
})
