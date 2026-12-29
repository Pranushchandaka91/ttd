import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App, { createQueryClient } from './App'
import { getDb } from '@/mocks/db'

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
