import type { ReactElement } from 'react'
import { render } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { getDb } from '@/mocks/db'

function Where() {
  return <p data-testid="where">{useLocation().pathname}</p>
}

/** Renders one screen as a signed-in role, with a fresh query cache and a visible current path. */
export function renderScreen(ui: ReactElement, role: 'pa' | 'politician' = 'pa', path = '/here') {
  getDb().session.role = role
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path={path} element={ui} />
          <Route path="*" element={<Where />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}
