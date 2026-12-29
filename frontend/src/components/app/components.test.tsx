import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { MaskedAadhaar } from './masked-aadhaar'
import { EligibilityFlag } from './eligibility-flag'
import { QuotaCounter } from './quota-counter'
import { StatusBadge } from './status-badge'
import { ErrorBanner } from './error-banner'
import { ApiError } from '@/api/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AppShell } from '@/components/layout/app-shell'
import type { Role } from '@/api/types'

describe('MaskedAadhaar', () => {
  it('shows a masked number as given', () => {
    render(<MaskedAadhaar value="XXXX-XXXX-1234" />)
    expect(screen.getByText('XXXX-XXXX-1234')).toBeInTheDocument()
  })
  it.each(['123456789012', '1234 5678 9012', '1234-5678-9012'])('refuses to draw a full number (%s)', (full) => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<MaskedAadhaar value={full} />)).toThrow(/unmasked/)
    spy.mockRestore()
  })
})

describe('EligibilityFlag', () => {
  it('always shows the reason next to the flag', () => {
    render(<EligibilityFlag flag="not_eligible" reason="Not on party list" />)
    expect(screen.getByText('Not eligible')).toBeInTheDocument()
    expect(screen.getByText('Not on party list')).toBeInTheDocument()
  })
  it('marks a new Friends & Family person', () => {
    render(<EligibilityFlag flag="eligible" reason="First time" newFriendsFamily />)
    expect(screen.getByText('Eligible')).toBeInTheDocument()
    expect(screen.getByText('New Friends & Family')).toBeInTheDocument()
  })
})

describe('QuotaCounter', () => {
  it('draws one pip per slot, filled for used ones, and says the numbers in words', () => {
    render(<QuotaCounter quota={{ category: 'party', limit: 4, used: 3, left: 1 }} />)
    const pips = screen.getByTestId('quota-pips').children
    expect(pips).toHaveLength(4)
    expect([...pips].filter((p) => p.getAttribute('data-filled') === 'true')).toHaveLength(3)
    expect(screen.getByText(/slots left/)).toHaveTextContent('1 of 4 slots left')
  })
})

describe('StatusBadge', () => {
  it('uses the human label', () => {
    render(<StatusBadge status="carried_over" />)
    expect(screen.getByText('Carried over')).toBeInTheDocument()
  })
})

describe('ErrorBanner', () => {
  it('names a full quota specifically and shows the server message', () => {
    render(<ErrorBanner error={new ApiError('QUOTA_EXHAUSTED', 'The last slot was just taken.', 409)} />)
    expect(screen.getByRole('alert')).toHaveTextContent('No slots left')
    expect(screen.getByRole('alert')).toHaveTextContent('The last slot was just taken.')
  })
  it('falls back to a plain message for unknown errors', () => {
    render(<ErrorBanner error={new Error('boom')} />)
    expect(screen.getByRole('alert')).not.toHaveTextContent('boom')
  })
  it('renders nothing without an error', () => {
    const { container } = render(<ErrorBanner error={null} />)
    expect(container).toBeEmptyDOMElement()
  })
})

function shell(role: Role) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(<QueryClientProvider client={qc}><MemoryRouter><AppShell role={role} name="Asha Rao" onSignOut={() => {}}>x</AppShell></MemoryRouter></QueryClientProvider>)
  return screen.getByRole('navigation', { name: 'Main' })
}

describe('shells show only their own role navigation (a convenience; the server is the permission)', () => {
  it('PA has no Approvals, Audit log or Settings', () => {
    const nav = shell('pa')
    expect(nav).toHaveTextContent('New request')
    expect(nav).not.toHaveTextContent('Approvals')
    expect(nav).not.toHaveTextContent('Audit log')
    expect(nav).not.toHaveTextContent('Settings')
  })
  it('politician has everything the PA has, plus Approvals, Settings and the Audit log', () => {
    const labels = within(shell('politician')).getAllByRole('link').map((a) => a.textContent)
    for (const pa of ['New request', 'Search', 'Lists', 'Approved', 'History', 'Priority list']) expect(labels).toContain(pa)
    for (const only of ['Approvals', 'Settings', 'Audit log']) expect(labels).toContain(only)
  })
  it('puts Approvals first for the politician, so waiting people are one tap away', () => {
    expect(within(shell('politician')).getAllByRole('link')[0]).toHaveTextContent('Approvals')
  })
})

describe('MaskedAadhaar allow-list', () => {
  it.each(['1234/5678/9012', '1234.5678.9012', 'XXXX-5678-9012', '1234567890123', 'abc'])('never draws %s', (odd) => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<MaskedAadhaar value={odd} />)).toThrow()
    spy.mockRestore()
  })
})
