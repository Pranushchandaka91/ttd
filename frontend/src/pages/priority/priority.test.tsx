import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { getDb } from '@/mocks/db'
import { server } from '@/mocks/server'
import { renderScreen } from '@/test/render'
import QueuePage from '@/pages/politician/queue'
import PriorityPage from '.'

const open = async (role: 'pa' | 'politician' = 'politician') => {
  renderScreen(<PriorityPage manage={role === 'politician'} />, role)
  await screen.findByText('Test Person Charlie')
}
const rows = () => within(screen.getByRole('table', { name: 'Priority list' })).getAllByRole('row').slice(1)

describe('Priority list', () => {
  it('lists carried-over requests in order of arrival with the details the politician needs', async () => {
    await open()
    expect(rows().map((r) => within(r).getAllByRole('cell')[1].textContent)).toEqual([expect.stringMatching(/^Test Person Charlie/), expect.stringMatching(/^Test Person Delta.*Waiting for a new date/)])
    const first = rows()[0]
    expect(within(first).getAllByRole('cell')[0]).toHaveTextContent('1')
    expect(first).toHaveTextContent('XXXX-XXXX-0003')
    expect(first).toHaveTextContent('Party')
  })

  it('the PA can read the list but has no Remove control', async () => {
    await open('pa')
    expect(screen.queryByRole('button', { name: /Remove/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('columnheader', { name: 'Actions' })).not.toBeInTheDocument()
  })

  it('the politician sees Remove on every entry', async () => {
    await open()
    expect(screen.getAllByRole('button', { name: /Remove .* from the priority list/ })).toHaveLength(2)
  })

  it('Remove asks for a reason and stays disabled until there is one', async () => {
    const user = userEvent.setup()
    await open()
    await user.click(screen.getByRole('button', { name: 'Remove Test Person Charlie from the priority list' }))
    const dialog = await screen.findByRole('dialog')
    expect(dialog).toHaveTextContent('goes back into the normal queue')
    const confirm = within(dialog).getByRole('button', { name: 'Remove from priority list' })
    expect(confirm).toBeDisabled()
    await user.type(within(dialog).getByLabelText('Reason'), 'ok')
    expect(confirm).toBeDisabled()
    await user.type(within(dialog).getByLabelText('Reason'), 'k')
    expect(confirm).toBeEnabled()
  })

  it('removing sends the reason, drops the entry, and logs it', async () => {
    const user = userEvent.setup()
    await open()
    await user.click(screen.getByRole('button', { name: 'Remove Test Person Charlie from the priority list' }))
    const dialog = await screen.findByRole('dialog')
    await user.type(within(dialog).getByLabelText('Reason'), 'Withdrew the request')
    await user.click(within(dialog).getByRole('button', { name: 'Remove from priority list' }))
    await waitFor(() => expect(screen.queryByText('Test Person Charlie')).not.toBeInTheDocument())
    expect(getDb().audit[0]).toMatchObject({ action: 'priority.removed' })
    expect(getDb().audit[0].summary).toContain('Withdrew the request')
    expect(screen.getByText('Test Person Delta')).toBeInTheDocument()
  })

  it('a removed entry is no longer pinned at the top of the queue', async () => {
    const user = userEvent.setup()
    await open()
    await user.click(screen.getByRole('button', { name: 'Remove Test Person Charlie from the priority list' }))
    await user.type(within(await screen.findByRole('dialog')).getByLabelText('Reason'), 'Withdrew the request')
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Remove from priority list' }))
    await waitFor(() => expect(screen.queryByText('Test Person Charlie')).not.toBeInTheDocument())
    document.body.innerHTML = ''
    renderScreen(<QueuePage />, 'politician')
    const party = await screen.findByRole('region', { name: 'Party' })
    const charlie = (await within(party).findByRole('heading', { name: 'Test Person Charlie' })).closest('[data-testid="request-card"]')!
    expect(charlie).not.toHaveTextContent('Carried over')
    expect(within(party).getAllByTestId('request-card')[0]).not.toBe(charlie)
  })

  it('shows the server message if the removal is refused and keeps the entry', async () => {
    const user = userEvent.setup()
    server.use(http.delete('*/api/priority-list/r5', () => HttpResponse.json({ ok: false, error: { code: 'NOT_FOUND', message: 'Priority entry not found.' } }, { status: 404 })))
    await open()
    await user.click(screen.getByRole('button', { name: 'Remove Test Person Charlie from the priority list' }))
    const dialog = await screen.findByRole('dialog')
    await user.type(within(dialog).getByLabelText('Reason'), 'Withdrew the request')
    await user.click(within(dialog).getByRole('button', { name: 'Remove from priority list' }))
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('Priority entry not found.')
    expect(getDb().requests.find((r) => r.id === 'r5')?.carriedOver).toBe(true)
  })

  it('shows an empty state when no one was carried over', async () => {
    getDb().requests.forEach((r) => { r.carriedOver = false })
    renderScreen(<PriorityPage />, 'pa')
    expect(await screen.findByText('No one on the priority list')).toBeInTheDocument()
  })

  it('shows the error with Try again when it cannot load', async () => {
    const user = userEvent.setup()
    server.use(http.get('*/api/priority-list', () => HttpResponse.error()))
    renderScreen(<PriorityPage />, 'pa')
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not reach the server')
    server.resetHandlers()
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('Test Person Charlie')).toBeInTheDocument()
  })

  it('the server mock refuses a PA removal with 403', async () => {
    getDb().session.role = 'pa'
    const res = await fetch('http://localhost:3000/api/priority-list/r5', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ reason: 'trying' }) })
    expect(res.status).toBe(403)
    expect(getDb().requests.find((r) => r.id === 'r5')?.carriedOver).toBe(true)
  })
})
