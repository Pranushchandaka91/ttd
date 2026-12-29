import { render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { getDb } from '@/mocks/db'
import { RequireRole } from './guard'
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
