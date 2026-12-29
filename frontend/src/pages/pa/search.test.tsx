import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderScreen } from '@/test/render'
import { takePrefill } from '@/lib/prefill'
import SearchPage from './search'

const FULL_AADHAAR = /\d{4}\s?-?\d{4}\s?-?\d{4}/

describe('PA search', () => {
  it('shows which kind of value it detected while typing', async () => {
    const user = userEvent.setup()
    renderScreen(<SearchPage />)
    await user.type(screen.getByLabelText(/Aadhaar number, phone/), '98765 43210')
    expect(screen.getByText('Searching by phone number')).toBeInTheDocument()
  })

  it('finds a person by name and shows only the masked Aadhaar', async () => {
    const user = userEvent.setup()
    const { container } = renderScreen(<SearchPage />)
    await user.type(screen.getByLabelText(/Aadhaar number, phone/), 'alpha')
    await user.click(screen.getByRole('button', { name: 'Search' }))
    expect(await screen.findByRole('table')).toBeInTheDocument()
    expect(screen.getAllByText(/^XXXX-XXXX-\d{4}$/).length).toBeGreaterThan(0)
    expect(container.textContent).not.toMatch(FULL_AADHAAR)
  })

  it('sends a typed Aadhaar in the body, never the URL, and clears the box afterwards', async () => {
    const user = userEvent.setup()
    const seen: string[] = []
    const orig = globalThis.fetch
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      seen.push(`${init?.method ?? 'GET'} ${typeof input === 'string' ? input : (input as Request).url ?? String(input)}`)
      return orig(input, init)
    }) as typeof fetch
    try {
      const { container } = renderScreen(<SearchPage />)
      const box = screen.getByLabelText(/Aadhaar number, phone/)
      await user.type(box, '900000000001')
      await user.click(screen.getByRole('button', { name: 'Search' }))
      await waitFor(() => expect(seen.some((s) => s.includes('/people/search'))).toBe(true))
      expect(seen.join('\n')).not.toMatch(/9000+1|900000000001/)
      expect(box).toHaveValue('')
      expect(container.textContent).not.toContain('900000000001')
    } finally {
      globalThis.fetch = orig
    }
  })

  it('offers to enter a new person and carries the typed name to the form', async () => {
    const user = userEvent.setup()
    renderScreen(<SearchPage />, 'pa', '/pa/search')
    await user.type(screen.getByLabelText(/Aadhaar number, phone/), 'Nobody Atall')
    await user.click(screen.getByRole('button', { name: 'Search' }))
    await user.click(await screen.findByRole('button', { name: 'Enter as a new person' }))
    expect(await screen.findByTestId('where')).toHaveTextContent('/pa/new')
    expect(takePrefill()).toEqual({ name: 'Nobody Atall' })
  })

  it('for the politician the same button leads to the politician New request screen', async () => {
    const user = userEvent.setup()
    renderScreen(<SearchPage />, 'politician', '/search')
    await user.type(screen.getByLabelText(/Aadhaar number, phone/), 'Nobody Atall')
    await user.click(screen.getByRole('button', { name: 'Search' }))
    await user.click(await screen.findByRole('button', { name: 'Enter as a new person' }))
    expect(await screen.findByTestId('where')).toHaveTextContent(/^\/new$/)
    takePrefill()
  })

  it('shows the server error', async () => {
    const user = userEvent.setup()
    renderScreen(<SearchPage />, 'pa')
    const { getDb } = await import('@/mocks/db')
    getDb().session.role = null
    await user.type(screen.getByLabelText(/Aadhaar number, phone/), 'alpha')
    await user.click(screen.getByRole('button', { name: 'Search' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Sign in to continue.')
  })
})
