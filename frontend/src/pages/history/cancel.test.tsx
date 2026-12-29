import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { getDb } from '@/mocks/db'
import { server } from '@/mocks/server'
import { renderScreen } from '@/test/render'
import HistoryPage from '.'

const API = 'http://localhost:3000/api'
const post = (path: string, body: unknown = {}) =>
  fetch(`${API}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })

async function approve(id: string) {
  getDb().session.role = 'politician'
  return (await (await post(`/requests/${id}/approve`, { idempotencyKey: crypto.randomUUID() })).json()).data.letter as { id: string; number: string }
}
const open = async (canCancel = true, role: 'pa' | 'politician' = 'politician') => {
  renderScreen(<HistoryPage canCancel={canCancel} />, role)
  await screen.findByRole('table', { name: 'Request history' })
}
const row = (name: string) => screen.getByText(name).closest('tr') as HTMLElement
const cancelBtn = (name: string) => within(row(name)).queryByRole('button', { name: `Cancel the letter for ${name}` })
const quotaLeft = async () => ((await (await fetch(`${API}/requests/queue`)).json()).data.groups as { category: string; quota: { left: number } }[]).find((g) => g.category === 'party')!.quota.left

describe('Cancel a letter from history', () => {
  it('is offered only on approved and issued letters', async () => {
    const a = await approve('r1') // approved
    const b = await approve('r3') // will be issued
    await post(`/letters/${b.id}/prints`)
    const c = await approve('r4') // will be cancelled
    await post(`/letters/${c.id}/cancel`, { reason: 'Earlier cancel' })
    await open()
    const nameOf = (id: string) => getDb().requests.find((r) => r.id === id)!.personName
    expect(a.number).toBeTruthy()
    expect(cancelBtn(nameOf('r1'))).toBeInTheDocument() // approved
    expect(cancelBtn(nameOf('r3'))).toBeInTheDocument() // issued
    expect(cancelBtn(nameOf('r4'))).not.toBeInTheDocument() // cancelled
    // pending (Echo), rejected (Test Family Hotel), carried over (Charlie) and cancelled (r4's person) have none
    expect(cancelBtn('Test Person Echo')).not.toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /Cancel the letter/ })).toHaveLength(2)
  })

  it('the PA never sees Cancel, and the server refuses the PA anyway', async () => {
    const l = await approve('r1')
    getDb().session.role = 'pa'
    await open(false, 'pa')
    expect(screen.queryByRole('button', { name: /Cancel the letter/ })).not.toBeInTheDocument()
    const res = await post(`/letters/${l.id}/cancel`, { reason: 'Trying as PA' })
    expect(res.status).toBe(403)
    expect(getDb().letters.find((x) => x.id === l.id)?.status).toBe('approved')
  })

  it('explains what happens, and needs a reason of at least 3 characters', async () => {
    const user = userEvent.setup()
    const l = await approve('r1')
    await open()
    await user.click(cancelBtn('Test Person Alpha')!)
    const dialog = await screen.findByRole('dialog')
    expect(dialog).toHaveTextContent(l.number)
    expect(dialog).toHaveTextContent('number is kept and never used again')
    expect(dialog).toHaveTextContent("slot and the person's once-per-term record are given back")
    const confirm = within(dialog).getByRole('button', { name: 'Cancel letter' })
    expect(confirm).toBeDisabled()
    await user.type(within(dialog).getByLabelText('Reason'), 'ok')
    expect(confirm).toBeDisabled()
    await user.type(within(dialog).getByLabelText('Reason'), 'k')
    expect(confirm).toBeEnabled()
  })

  it('cancelling marks it Cancelled, keeps the number, returns the slot and term record, and logs it', async () => {
    const user = userEvent.setup()
    const l = await approve('r1')
    const before = await quotaLeft()
    expect(getDb().people.find((p) => p.id === getDb().requests.find((r) => r.id === 'r1')!.personId)?.usedThisTerm).toBe(true)
    await open()
    await user.click(cancelBtn('Test Person Alpha')!)
    const dialog = await screen.findByRole('dialog')
    await user.type(within(dialog).getByLabelText('Reason'), 'Issued in error')
    await user.click(within(dialog).getByRole('button', { name: 'Cancel letter' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await waitFor(() => expect(within(row('Test Person Alpha')).getByText('Cancelled')).toBeInTheDocument())
    expect(row('Test Person Alpha')).toHaveTextContent(l.number)
    expect(cancelBtn('Test Person Alpha')).not.toBeInTheDocument() // nothing to un-cancel with
    expect(await quotaLeft()).toBe(before + 1)
    expect(getDb().people.find((p) => p.id === getDb().requests.find((r) => r.id === 'r1')!.personId)?.usedThisTerm).toBe(false)
    expect(getDb().letters.find((x) => x.id === l.id)).toMatchObject({ status: 'cancelled', cancelReason: 'Issued in error', number: l.number })
    expect(getDb().audit[0]).toMatchObject({ action: 'letter.cancelled' })
  })

  it('a cancelled letter cannot be cancelled again', async () => {
    const l = await approve('r1')
    await post(`/letters/${l.id}/cancel`, { reason: 'First' })
    const res = await post(`/letters/${l.id}/cancel`, { reason: 'Again' })
    expect(res.status).toBe(409)
  })

  it('shows the server message if the cancel is refused and keeps the dialog open', async () => {
    const user = userEvent.setup()
    const l = await approve('r1')
    server.use(http.post(`*/api/letters/${l.id}/cancel`, () => HttpResponse.json({ ok: false, error: { code: 'INTERNAL', message: 'Could not cancel just now.' } }, { status: 500 })))
    await open()
    await user.click(cancelBtn('Test Person Alpha')!)
    const dialog = await screen.findByRole('dialog')
    await user.type(within(dialog).getByLabelText('Reason'), 'Issued in error')
    await user.click(within(dialog).getByRole('button', { name: 'Cancel letter' }))
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('Could not cancel just now.')
    expect(getDb().letters.find((x) => x.id === l.id)?.status).toBe('approved')
  })

  it('Keep the letter closes without cancelling', async () => {
    const user = userEvent.setup()
    const l = await approve('r1')
    await open()
    await user.click(cancelBtn('Test Person Alpha')!)
    const dialog = await screen.findByRole('dialog')
    await user.click(within(dialog).getByRole('button', { name: 'Keep the letter' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(getDb().letters.find((x) => x.id === l.id)?.status).toBe('approved')
  })
})
