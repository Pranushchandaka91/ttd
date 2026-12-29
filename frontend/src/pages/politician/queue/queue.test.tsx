import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { getDb } from '@/mocks/db'
import { server } from '@/mocks/server'
import { renderScreen } from '@/test/render'
import QueuePage from '.'

const card = (name: string) => screen.getByRole('heading', { name }).closest('[data-testid="request-card"]') as HTMLElement
const open = async () => { renderScreen(<QueuePage />, 'politician'); await screen.findByRole('heading', { name: 'Party' }) }

describe('Politician queue', () => {
  it('shows three groups, each with its quota in words', async () => {
    await open()
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual(['Party', 'Friends & Family', '₹300 darshan'])
    expect(screen.getByRole('region', { name: 'Party' })).toHaveTextContent('4 of 4 slots left')
  })

  it('pins the carried-over request first and shows what the politician needs', async () => {
    await open()
    const cards = within(screen.getByRole('region', { name: 'Party' })).getAllByTestId('request-card')
    expect(cards[0]).toHaveTextContent('Test Person Charlie')
    expect(cards[0]).toHaveTextContent('Carried over')
    const c = card('Test Person Charlie')
    expect(c).toHaveTextContent('XXXX-XXXX-0003')
    expect(c).toHaveTextContent('Ramarao sir')
    expect(c).toHaveTextContent('On the party list')
  })

  it('shows only the concise facts in the row, and opens the details when the row is tapped', async () => {
    const user = userEvent.setup()
    await open()
    const c = card('Test Person Charlie')
    const toggle = within(c).getByRole('button', { name: 'Test Person Charlie' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(within(c).getByText('Eligible')).toBeInTheDocument()
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(document.getElementById(toggle.getAttribute('aria-controls')!)).toHaveTextContent('Ramarao sir')
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
  })

  it('marks a Not eligible request and offers Approve anyway instead of Approve', async () => {
    await open()
    const c = card('Test Person Echo')
    expect(c).toHaveAttribute('data-flag', 'not_eligible')
    expect(c).toHaveTextContent('Already received a letter on 12 Mar 2026')
    expect(within(c).getByRole('button', { name: 'Approve anyway' })).toBeInTheDocument()
    expect(within(c).queryByRole('button', { name: 'Approve' })).not.toBeInTheDocument()
  })

  it('a request waiting for a new date cannot be approved', async () => {
    await open()
    const c = card('Test Person Delta')
    expect(c).toHaveTextContent('Waiting for the PA to confirm a new date')
    expect(within(c).queryByRole('button', { name: /Approve/ })).not.toBeInTheDocument()
    expect(within(c).getByRole('button', { name: 'Reject' })).toBeInTheDocument()
  })

  it('approve asks once, then shows the letter number only after the server confirms, and the card leaves the queue', async () => {
    const user = userEvent.setup()
    await open()
    await user.click(within(card('Test Person Alpha')).getByRole('button', { name: 'Approve' }))
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByRole('heading', { name: 'Approve this letter' })).toBeInTheDocument()
    expect(within(dialog).queryByText(/Letter number/)).not.toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: 'Approve' }))
    expect(await within(dialog).findByText(/Letter number/)).toHaveTextContent('Lr.No. MOCK-0001')
    await user.click(within(dialog).getByRole('button', { name: 'Done' }))
    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Test Person Alpha' })).not.toBeInTheDocument())
    expect(screen.getByRole('region', { name: 'Party' })).toHaveTextContent('3 of 4 slots left')
  })

  it('approve anyway stays disabled until a reason is typed, and the reason is sent', async () => {
    const user = userEvent.setup()
    await open()
    await user.click(within(card('Test Person Echo')).getByRole('button', { name: 'Approve anyway' }))
    const dialog = await screen.findByRole('dialog')
    const confirm = within(dialog).getByRole('button', { name: 'Approve anyway' })
    expect(confirm).toBeDisabled()
    await user.type(within(dialog).getByLabelText('Reason'), 'Senior leader')
    expect(confirm).toBeEnabled()
    await user.click(confirm)
    await within(dialog).findByText(/Letter number/)
    expect(getDb().requests.find((r) => r.id === 'r2')?.decisionReason).toBe('Senior leader')
  })

  it('reject works without a reason', async () => {
    const user = userEvent.setup()
    await open()
    await user.click(within(card('Test Person Alpha')).getByRole('button', { name: 'Reject' }))
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByLabelText('Reason (optional)')).toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: 'Reject' }))
    expect(await within(dialog).findByRole('heading', { name: 'Rejected' })).toBeInTheDocument()
    expect(getDb().requests.find((r) => r.id === 'r1')?.status).toBe('rejected')
  })

  it('with no slots left, Approve is replaced by a message that links to Settings', async () => {
    getDb().settings.quotas.party = 0
    await open()
    const c = card('Test Person Alpha')
    expect(within(c).queryByRole('button', { name: /Approve/ })).not.toBeInTheDocument()
    // A full-size button, not a small inline link, because this is the politician's phone.
    const link = within(c).getByRole('link', { name: 'Change the quota in Settings' })
    expect(link).toHaveAttribute('href', '/settings')
    expect(link).toHaveClass('h-11')
  })

  it('QUOTA_EXHAUSTED from a race shows a clear message, refreshes, and does not pretend it worked', async () => {
    const user = userEvent.setup()
    getDb().settings.quotas.party = 1
    await open()
    await user.click(within(card('Test Person Alpha')).getByRole('button', { name: 'Approve' }))
    const dialog = await screen.findByRole('dialog')
    // Someone else takes the last slot first.
    await fetch('http://localhost:3000/api/requests/r5/approve', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })
    await user.click(within(dialog).getByRole('button', { name: 'Approve' }))
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('No slots left')
    expect(within(dialog).queryByText(/Letter number/)).not.toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: 'Back to queue' })).toBeInTheDocument()
    expect(getDb().letters).toHaveLength(1)
  })

  it('a double tap sends one approval', async () => {
    const user = userEvent.setup()
    let calls = 0
    server.use(http.post('*/api/requests/:id/approve', async () => {
      calls++
      await new Promise((r) => setTimeout(r, 50))
      return HttpResponse.json({ ok: false, error: { code: 'INTERNAL', message: 'Stubbed failure.' } }, { status: 500 })
    }))
    await open()
    await user.click(within(card('Test Person Alpha')).getByRole('button', { name: 'Approve' }))
    const dialog = await screen.findByRole('dialog')
    await user.dblClick(within(dialog).getByRole('button', { name: 'Approve' }))
    await waitFor(() => expect(within(dialog).getByRole('alert')).toBeInTheDocument())
    expect(calls).toBe(1)
  })

  it('a network failure leaves the request pending and says to try again, reusing the same key', async () => {
    const user = userEvent.setup()
    const keys: string[] = []
    let fail = true
    server.use(http.post('*/api/requests/r1/approve', async ({ request }) => {
      keys.push(((await request.clone().json()) as { idempotencyKey: string }).idempotencyKey)
      if (fail) return HttpResponse.error()
      return HttpResponse.json({ ok: true, data: { request: {}, letter: { number: 'Lr.No. MOCK-9999' } } })
    }))
    await open()
    await user.click(within(card('Test Person Alpha')).getByRole('button', { name: 'Approve' }))
    const dialog = await screen.findByRole('dialog')
    await user.click(within(dialog).getByRole('button', { name: 'Approve' }))
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('Could not reach the server')
    expect(getDb().requests.find((r) => r.id === 'r1')?.status).toBe('pending')
    fail = false
    await user.click(within(dialog).getByRole('button', { name: 'Approve' }))
    await within(dialog).findByText(/MOCK-9999/)
    expect(keys).toHaveLength(2)
    expect(keys[0]).toBe(keys[1])
  })

  it('a failed refresh after approving keeps the open dialog and its letter number on screen', async () => {
    const user = userEvent.setup()
    await open()
    await user.click(within(card('Test Person Alpha')).getByRole('button', { name: 'Approve' }))
    const dialog = await screen.findByRole('dialog')
    // The approval itself goes through, but the refresh that follows it fails.
    server.use(http.get('*/api/requests/queue', () => HttpResponse.error()))
    await user.click(within(dialog).getByRole('button', { name: 'Approve' }))
    expect(await within(dialog).findByText(/Letter number/)).toBeInTheDocument()
    // The refresh failed, but the list, the banner and the open dialog all stay.
    expect(await screen.findByText(/Could not reach the server/)).toBeInTheDocument()
    expect(screen.getByRole('dialog')).toBe(dialog)
    expect(within(dialog).getByText(/Letter number/)).toBeInTheDocument()
  })

  it('approve anyway needs a reason of at least 3 characters, as the server does', async () => {
    const user = userEvent.setup()
    await open()
    await user.click(within(card('Test Person Echo')).getByRole('button', { name: 'Approve anyway' }))
    const dialog = await screen.findByRole('dialog')
    await user.type(within(dialog).getByLabelText('Reason'), 'ok')
    expect(within(dialog).getByRole('button', { name: 'Approve anyway' })).toBeDisabled()
    await user.type(within(dialog).getByLabelText('Reason'), 'k')
    expect(within(dialog).getByRole('button', { name: 'Approve anyway' })).toBeEnabled()
  })

  it('shows the server error with a Try again button when the queue cannot load', async () => {
    const user = userEvent.setup()
    server.use(http.get('*/api/requests/queue', () => HttpResponse.error()))
    renderScreen(<QueuePage />, 'politician')
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not reach the server')
    server.resetHandlers()
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('heading', { name: 'Party' })).toBeInTheDocument()
  })
})
