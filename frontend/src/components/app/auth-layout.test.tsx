import { render, screen } from '@testing-library/react'
import { AuthLayout } from './auth-layout'

describe('AuthLayout', () => {
  it('renders the form it is given and the brand', () => {
    render(<AuthLayout><h1>Sign in</h1><button>Continue</button></AuthLayout>)
    expect(screen.getByRole('button', { name: 'Continue' })).toBeInTheDocument()
    expect(screen.getAllByText('Darshan letters').length).toBeGreaterThan(0)
  })

  it('leaves the form title as the only heading, so the page has one title', () => {
    render(<AuthLayout><h1>Sign in</h1></AuthLayout>)
    expect(screen.getAllByRole('heading')).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1, name: 'Sign in' })).toBeInTheDocument()
  })

  it('lists the three steps of the process in order', () => {
    render(<AuthLayout><h1>Sign in</h1></AuthLayout>)
    const steps = screen.getAllByRole('listitem').map((li) => li.textContent)
    expect(steps).toHaveLength(3)
    expect(steps[0]).toContain('Enter')
    expect(steps[1]).toContain('Approve')
    expect(steps[2]).toContain('Print')
  })
})
