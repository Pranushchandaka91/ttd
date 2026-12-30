import { render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { getDb } from '@/mocks/db'
import { RequireRole, landingFor } from './guard'
import { SessionProvider } from './session'

function renderAt(path: string, role: 'pa' | 'politician' | null) {
  getDb().session.role = role
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={qc}>
      <SessionProvider>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/login" element={<p>PA login</p>} />
            <Route path="/login/politician" element={<p>Politician login</p>} />
            <Route path="/pa/new" element={<RequireRole role="pa"><p>PA home</p></RequireRole>} />
            <Route path="/audit" element={<RequireRole role="politician"><p>Audit log</p></RequireRole>} />
            <Route path="/queue" element={<RequireRole role="politician"><p>Queue</p></RequireRole>} />
          </Routes>
        </MemoryRouter>
      </SessionProvider>
    </QueryClientProvider>,
  )
}

describe('RequireRole', () => {
  it('sends a signed-out visitor to the right login', async () => {
    renderAt('/audit', null)
    expect(await screen.findByText('Politician login')).toBeInTheDocument()
  })
  it('shows the PA a Not allowed page, with a way home, for a politician screen typed into the address bar', async () => {
    renderAt('/audit', 'pa')
    expect(await screen.findByRole('heading', { name: 'Not allowed' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Go to your screens' })).toHaveAttribute('href', '/pa/new')
    expect(screen.queryByText('Audit log')).not.toBeInTheDocument()
  })
  it('lets the right role in', async () => {
    renderAt('/queue', 'politician')
    expect(await screen.findByText('Queue')).toBeInTheDocument()
  })
})

describe('landingFor', () => {
  it('returns the screen they were on when it is one of their own', () => {
    expect(landingFor('pa', '/pa/approved')).toBe('/pa/approved')
    expect(landingFor('politician', '/history')).toBe('/history')
  })
  it('goes home when there is no address, or it belongs to the other role', () => {
    expect(landingFor('pa', undefined)).toBe('/pa/new')
    expect(landingFor('politician', undefined)).toBe('/queue')
    expect(landingFor('pa', '/audit')).toBe('/pa/new')
    expect(landingFor('politician', '/pa/approved')).toBe('/queue')
  })
  it('never follows an address that is not one of the role\'s screens', () => {
    for (const bad of ['//evil.example', 'https://evil.example/pa/new', '/pa/new?next=//evil.example', '/login', 42, null]) {
      expect(landingFor('pa', bad)).toBe('/pa/new')
    }
  })
})
