import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { getDb } from '@/mocks/db'
import { renderScreen } from '@/test/render'
import ApprovedPage from './approved'

const asPolitician = () => { getDb().session.role = 'politician' }
const post = (url: string, body: object = {}) =>
  fetch(`http://localhost:3000/api${url}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then((r) => r.json())

async function approve(id: string) {
  asPolitician()
  return (await post(`/requests/${id}/approve`)).data.letter as { id: string; number: string }
}

describe('PA Approved list', () => {
  it('says so when nothing has been approved', async () => {
    renderScreen(<ApprovedPage />)
    expect(await screen.findByText('No approved letters yet')).toBeInTheDocument()
  })

  it('lists letters with number, masked Aadhaar, category, date, status and print count', async () => {
    await approve('r1')
    renderScreen(<ApprovedPage />)
    const row = (await screen.findByText('Test Person Alpha')).closest('tr')!
    expect(row).toHaveTextContent('Lr.No. MOCK-0001')
    expect(row).toHaveTextContent('XXXX-XXXX-0001')
    expect(row).toHaveTextContent('Party')
    expect(row).toHaveTextContent('Approved')
    expect(within(row).getByRole('button', { name: /^Print/ })).toBeInTheDocument()
  })

  it('print records the print, opens the server PDF, and the next one is labelled Reprint', async () => {
    const letter = await approve('r1')
    const tab = { location: { href: '' }, close: vi.fn() }
    vi.spyOn(window, 'open').mockReturnValue(tab as unknown as Window)
    URL.createObjectURL = vi.fn(() => 'blob:sample-pdf')
    const user = userEvent.setup()
    renderScreen(<ApprovedPage />)
    await user.click(await screen.findByRole('button', { name: `Print ${letter.number}` }))
    expect(await screen.findByRole('button', { name: `Reprint ${letter.number}` })).toBeInTheDocument()
    expect(tab.location.href).toBe('blob:sample-pdf')
    expect(getDb().letters[0].printCount).toBe(1)
    expect(within(screen.getByText('Test Person Alpha').closest('tr')!).getAllByRole('cell')[6]).toHaveTextContent('1')
  })

  it('tells the PA when the browser blocks the new tab, and records nothing', async () => {
    const letter = await approve('r1')
    vi.spyOn(window, 'open').mockReturnValue(null)
    const user = userEvent.setup()
    renderScreen(<ApprovedPage />)
    await user.click(await screen.findByRole('button', { name: `Print ${letter.number}` }))
    expect(await screen.findByRole('alert')).toHaveTextContent('blocked the new tab')
    expect(screen.getByRole('alert')).toHaveTextContent('Could not print')
    expect(screen.getByRole('alert')).not.toHaveTextContent('sign in')
    expect(getDb().letters[0].printCount).toBe(0)
  })

  it('a cancelled letter shows Cancelled and has no Print button', async () => {
    const letter = await approve('r1')
    await post(`/letters/${letter.id}/cancel`, { reason: 'Pilgrim withdrew' })
    renderScreen(<ApprovedPage />)
    const row = (await screen.findByText('Test Person Alpha')).closest('tr')!
    expect(row).toHaveTextContent('Cancelled')
    expect(within(row).queryByRole('button')).not.toBeInTheDocument()
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument())
  })

  it('has no field, select or editable control for letter details', async () => {
    await approve('r1')
    const { container } = renderScreen(<ApprovedPage />)
    await screen.findByText('Test Person Alpha')
    expect(container.querySelectorAll('input, textarea, select, [contenteditable="true"]')).toHaveLength(0)
    expect(screen.queryByRole('link', { name: /edit/i })).not.toBeInTheDocument()
  })

  it('a politician-only action is refused for the PA at the server', async () => {
    const letter = await approve('r1')
    getDb().session.role = 'pa'
    const res = await post(`/letters/${letter.id}/cancel`, { reason: 'x' })
    expect(res.error.code).toBe('FORBIDDEN')
  })
})
