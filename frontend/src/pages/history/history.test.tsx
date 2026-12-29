import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { getDb } from '@/mocks/db'
import { server } from '@/mocks/server'
import { renderScreen } from '@/test/render'
import HistoryPage from '.'

const API = 'http://localhost:3000/api'
const post = (path: string, body: unknown = {}) =>
  fetch(`${API}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then((r) => r.json())

/** Gives the mock a request in every status, using the real endpoints so the data is consistent.
 *  Keys are unique because the mock remembers approvals by key across tests. */
async function everyStatus() {
  getDb().session.role = 'politician'
  await post('/requests/r1/approve', { idempotencyKey: crypto.randomUUID() }) // approved
  const issued = (await post('/requests/r4/approve', { idempotencyKey: crypto.randomUUID() })).data.letter
  await post(`/letters/${issued.id}/prints`) // issued
  const cancelled = (await post('/requests/r3/approve', { idempotencyKey: crypto.randomUUID() })).data.letter
  await post(`/letters/${cancelled.id}/cancel`, { reason: 'Test cancel' }) // cancelled
  // pending (r2), rejected (r7) and carried over (r5, r6) are already in the seed.
}

const open = async (role: 'pa' | 'politician' = 'politician') => { renderScreen(<HistoryPage />, role); await screen.findByRole('table', { name: 'Request history' }) }
const rows = () => within(screen.getByRole('table', { name: 'Request history' })).getAllByRole('row').slice(1)
const badges = () => rows().map((r) => within(r).getAllByRole('cell')[3].textContent)

describe('History', () => {
  it('finds a request in every status, newest first', async () => {
    await everyStatus()
    await open()
    expect(new Set(badges())).toEqual(new Set(['Pending', 'Approved', 'Issued', 'Cancelled', 'Rejected', 'Carried over']))
    expect(rows()).toHaveLength(7)
  })

  it('shows who entered, who decided and when, and the letter number', async () => {
    await everyStatus()
    await open()
    const approved = screen.getByText('Test Person Alpha').closest('tr') as HTMLElement
    const cells = within(approved).getAllByRole('cell')
    expect(cells[4]).toHaveTextContent('Personal assistant')
    expect(cells[5]).toHaveTextContent(/Politician, \d/)
    expect(cells[6]).toHaveTextContent(/Lr\.No\./)
    const rejected = screen.getByText('Test Family Hotel').closest('tr') as HTMLElement
    expect(within(rejected).getAllByRole('cell')[5]).toHaveTextContent('Politician')
    expect(within(rejected).getAllByRole('cell')[6]).toHaveTextContent('')
  })

  it.each(['Pending', 'Approved', 'Issued', 'Cancelled', 'Rejected', 'Carried over'])('filters by status %s', async (label) => {
    const user = userEvent.setup()
    await everyStatus()
    await open()
    await user.selectOptions(screen.getByLabelText('Status'), label)
    await waitFor(() => expect(new Set(badges())).toEqual(new Set([label])))
    expect(rows().length).toBeGreaterThan(0)
  })

  it('filters by category', async () => {
    const user = userEvent.setup()
    await open()
    await user.selectOptions(screen.getByLabelText('Category'), screen.getByRole('option', { name: 'Friends & Family' }))
    await waitFor(() => expect(rows()).toHaveLength(2))
    expect(rows().every((r) => r.textContent?.includes('Friends & Family'))).toBe(true)
  })

  it('filters by the week a request was entered, including an older week', async () => {
    const user = userEvent.setup()
    await open()
    const old = getDb().requests.find((r) => r.id === 'r7')!.enteredAt.slice(0, 10)
    await user.type(screen.getByLabelText('A day in the week'), old)
    await waitFor(() => expect(rows()).toHaveLength(1))
    expect(rows()[0]).toHaveTextContent('Test Family Hotel')
  })

  it('narrows to one person and shows every letter they have received, with its term', async () => {
    const user = userEvent.setup()
    getDb().letters.push(
      { id: 'old1', number: 'Lr.No. OLD-0001', requestId: 'x1', personId: 'p1', personName: 'Test Person Alpha', aadhaarMasked: 'XXXX-XXXX-0001', category: 'party', darshanDate: '2021-03-04', approvedAt: '2021-03-01T10:00:00.000Z', approvedBy: 'politician', status: 'issued', printCount: 1, lastPrintedAt: null, lastPrintedBy: null, cancelledAt: null, cancelReason: null, term: '2019-2024' },
      { id: 'new1', number: 'Lr.No. NEW-0001', requestId: 'x2', personId: 'p1', personName: 'Test Person Alpha', aadhaarMasked: 'XXXX-XXXX-0001', category: 'party', darshanDate: '2025-03-04', approvedAt: '2025-03-01T10:00:00.000Z', approvedBy: 'politician', status: 'approved', printCount: 0, lastPrintedAt: null, lastPrintedBy: null, cancelledAt: null, cancelReason: null, term: '2024-2029' },
    )
    await open()
    await user.type(screen.getByLabelText('Find a person by name'), 'alpha')
    await user.click(screen.getByRole('button', { name: 'Find' }))
    await user.click(await screen.findByRole('button', { name: /Test Person Alpha/ }))
    const letters = await screen.findByRole('table', { name: 'Letters for Test Person Alpha' })
    expect(within(letters).getByText('Lr.No. OLD-0001').closest('tr')).toHaveTextContent('2019-2024')
    expect(within(letters).getByText('Lr.No. NEW-0001').closest('tr')).toHaveTextContent('2024-2029')
    await waitFor(() => expect(rows()).toHaveLength(1))
    expect(rows()[0]).toHaveTextContent('Test Person Alpha')
    await user.click(screen.getByRole('button', { name: /Clear the person filter/ }))
    await waitFor(() => expect(rows().length).toBeGreaterThan(1))
    expect(screen.queryByRole('table', { name: /Letters for/ })).not.toBeInTheDocument()
  })

  it('says so when a person has no letters yet', async () => {
    const user = userEvent.setup()
    await open()
    await user.type(screen.getByLabelText('Find a person by name'), 'bravo')
    await user.click(screen.getByRole('button', { name: 'Find' }))
    await user.click(await screen.findByRole('button', { name: /Test Person Bravo/ }))
    expect(await screen.findByText('No letters yet.')).toBeInTheDocument()
  })

  it('says so when no one has that name, and refuses an Aadhaar number in the name box', async () => {
    const user = userEvent.setup()
    await open()
    await user.type(screen.getByLabelText('Find a person by name'), 'zzzz')
    await user.click(screen.getByRole('button', { name: 'Find' }))
    expect(await screen.findByText('No one with that name.')).toBeInTheDocument()
    await user.clear(screen.getByLabelText('Find a person by name'))
    await user.type(screen.getByLabelText('Find a person by name'), '1234 5678 9012')
    await user.click(screen.getByRole('button', { name: 'Find' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Use Search to look up an Aadhaar number')
    expect(screen.getByLabelText('Find a person by name')).toHaveValue('')
  })

  it('has no controls to change anything for the PA, and never shows a full Aadhaar number', async () => {
    for (const role of ['pa'] as const) {
      const { unmount } = (renderScreen(<HistoryPage />, role), { unmount: () => undefined })
      await screen.findByRole('table', { name: 'Request history' })
      const names = screen.getAllByRole('button').map((b) => b.textContent)
      expect(names.filter((n) => /edit|delete|remove|cancel|approve|reject|print/i.test(n ?? ''))).toEqual([])
      expect(document.body.textContent).not.toMatch(/\d{12}/)
      expect(screen.getAllByText(/^XXXX-XXXX-\d{4}$/).length).toBeGreaterThan(0)
      unmount()
      document.body.innerHTML = ''
    }
  })

  it('pages', async () => {
    const user = userEvent.setup()
    const base = getDb().requests[0]
    for (let i = 0; i < 30; i++) getDb().requests.push({ ...base, id: `bulk${i}`, personName: `Bulk Person ${i}` })
    await open()
    expect(screen.getByText('Page 1 of 2')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(await screen.findByText('Page 2 of 2')).toBeInTheDocument()
    await user.selectOptions(screen.getByLabelText('Status'), 'Rejected')
    expect(await screen.findByText('Page 1 of 1')).toBeInTheDocument()
  })

  it('shows an empty state for filters that match nothing', async () => {
    const user = userEvent.setup()
    await open()
    await user.selectOptions(screen.getByLabelText('Status'), 'Cancelled')
    expect(await screen.findByText('Nothing matches these filters.')).toBeInTheDocument()
  })

  it('shows the error with Try again when history cannot load', async () => {
    const user = userEvent.setup()
    server.use(http.get('*/api/history', () => HttpResponse.error()))
    renderScreen(<HistoryPage />, 'pa')
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not reach the server')
    server.resetHandlers()
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('table', { name: 'Request history' })).toBeInTheDocument()
  })
})
