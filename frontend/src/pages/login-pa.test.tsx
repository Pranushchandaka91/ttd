import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App, { createQueryClient } from '@/App'
import { getDb } from '@/mocks/db'

async function openLogin() {
  getDb().session.role = null
  window.history.pushState({}, '', '/login')
  const user = userEvent.setup()
  render(<App queryClient={createQueryClient()} />)
  await screen.findByRole('heading', { name: 'Sign in' })
  return user
}

describe('PA sign-in presentation', () => {
  it('the visibility toggle shows and hides the typed characters', async () => {
    const user = await openLogin()
    const password = screen.getByLabelText('Password')
    const toggle = screen.getByRole('button', { name: 'Show characters' })
    expect(password).toHaveAttribute('type', 'password')
    expect(toggle).toHaveAttribute('aria-pressed', 'false')

    await user.type(password, 'demo-password')
    await user.click(toggle)
    expect(password).toHaveAttribute('type', 'text')
    expect(password).toHaveValue('demo-password')
    expect(toggle).toHaveAttribute('aria-pressed', 'true')

    await user.click(toggle)
    expect(password).toHaveAttribute('type', 'password')
  })

  it('the toggle is not named after the password, so the Password label stays unique', async () => {
    await openLogin()
    expect(screen.getAllByLabelText(/password/i)).toHaveLength(1)
  })

  it('describes the politician option for assistive technology while keeping its name', async () => {
    await openLogin()
    const link = screen.getByRole('link', { name: 'Politician sign-in' })
    expect(link).toHaveAccessibleDescription('Use the passkey on your phone')
  })

  it('marks both fields invalid when the server refuses the sign-in, and shows one alert', async () => {
    const user = await openLogin()
    await user.type(screen.getByLabelText('Username'), 'pa')
    await user.type(screen.getByLabelText('Password'), 'wrong')
    expect(screen.getByLabelText('Username')).not.toBeInvalid()
    await user.click(screen.getByRole('button', { name: 'Continue' }))

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Sign-in failed.')
    expect(alert).toHaveTextContent('Could not sign in')
    expect(alert).not.toHaveTextContent('Signed out')
    expect(screen.getByLabelText('Username')).toBeInvalid()
    expect(screen.getByLabelText('Password')).toBeInvalid()
  })

  it('tells the person which step they are on and who is signing in', async () => {
    const user = await openLogin()
    expect(screen.getByText('Step 1 of 2')).toBeInTheDocument()
    await user.type(screen.getByLabelText('Username'), 'pa')
    await user.type(screen.getByLabelText('Password'), 'demo-password')
    await user.click(screen.getByRole('button', { name: 'Continue' }))

    expect(await screen.findByText('Step 2 of 2')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Enter your code' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Politician sign-in' })).not.toBeInTheDocument()
  })
})
