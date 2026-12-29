import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { getDb } from '@/mocks/db'
import { server } from '@/mocks/server'
import { renderScreen } from '@/test/render'
import { todayIso } from '@/lib/format'
import QueuePage from '@/pages/politician/queue'
import PriorityPage from '.'

const plusDays = (n: number) => new Date(new Date(`${todayIso()}T00:00:00Z`).getTime() + n * 86_400_000).toISOString().slice(0, 10)
const rowOf = (name: string) => screen.getByText(name).closest('tr') as HTMLElement
const openAsPa = async () => { renderScreen(<PriorityPage confirmDates />, 'pa'); await screen.findByText('Test Person Delta') }
const openDialog = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(screen.getByRole('button', { name: 'Set a new darshan date for Test Person Delta' }))
  return screen.findByRole('dialog')
}

describe('Carried-over request needs a new date', () => {
  it('the PA sees "Needs a new date" and the button only on the request whose date has passed', async () => {
    await openAsPa()
    expect(within(rowOf('Test Person Delta')).getByText('Needs a new date')).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /Set a new darshan date/ })).toHaveLength(1)
    expect(within(rowOf('Test Person Charlie')).queryByText(/new date/)).not.toBeInTheDocument()
  })

  it('the politician sees "Waiting for a new date" and cannot set one', async () => {
    renderScreen(<PriorityPage manage />, 'politician')
    await screen.findByText('Test Person Delta')
    expect(within(rowOf('Test Person Delta')).getByText('Waiting for a new date')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Set a new darshan date/ })).not.toBeInTheDocument()
  })

  it('shows the old date, asks for a new one, and refuses a missing or past date', async () => {
    const user = userEvent.setup()
    await openAsPa()
    const dialog = await openDialog(user)
    expect(dialog).toHaveTextContent('has passed')
    await user.click(within(dialog).getByRole('button', { name: 'Save new date' }))
    expect(await within(dialog).findByText('Enter the new darshan date')).toBeInTheDocument()
    await user.type(within(dialog).getByLabelText('New darshan date'), plusDays(-1))
    await user.click(within(dialog).getByRole('button', { name: 'Save new date' }))
    expect(await within(dialog).findByText('The darshan date cannot be in the past')).toBeInTheDocument()
    expect(getDb().requests.find((r) => r.id === 'r6')?.needsNewDate).toBe(true)
  })

  it('checks the accommodation dates: both or neither, and the end not before the start', async () => {
    const user = userEvent.setup()
    await openAsPa()
    const dialog = await openDialog(user)
    await user.type(within(dialog).getByLabelText('New darshan date'), plusDays(3))
    await user.type(within(dialog).getByLabelText('Accommodation from (optional)'), plusDays(3))
    await user.click(within(dialog).getByRole('button', { name: 'Save new date' }))
    expect(await within(dialog).findByText('Enter both accommodation dates, or neither')).toBeInTheDocument()
    await user.type(within(dialog).getByLabelText('Accommodation to (optional)'), plusDays(2))
    await user.click(within(dialog).getByRole('button', { name: 'Save new date' }))
    expect(await within(dialog).findByText('The end date is before the start date')).toBeInTheDocument()
    expect(getDb().requests.find((r) => r.id === 'r6')?.needsNewDate).toBe(true)
  })

  it('saving sends the dates, logs it, and the request stays in its place on the list but loses the marker', async () => {
    const user = userEvent.setup()
    await openAsPa()
    const dialog = await openDialog(user)
    await user.type(within(dialog).getByLabelText('New darshan date'), plusDays(4))
    await user.type(within(dialog).getByLabelText('Accommodation from (optional)'), plusDays(3))
    await user.type(within(dialog).getByLabelText('Accommodation to (optional)'), plusDays(5))
    await user.click(within(dialog).getByRole('button', { name: 'Save new date' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await waitFor(() => expect(screen.queryByText('Needs a new date')).not.toBeInTheDocument())
    const r = getDb().requests.find((x) => x.id === 'r6')!
    expect(r).toMatchObject({ darshanDate: plusDays(4), accommodationFrom: plusDays(3), accommodationTo: plusDays(5), needsNewDate: false, carriedOver: true })
    expect(getDb().audit[0]).toMatchObject({ action: 'request.dates_confirmed' })
    const names = within(screen.getByRole('table', { name: 'Priority list' })).getAllByRole('row').slice(1).map((x) => x.textContent)
    expect(names[0]).toContain('Test Person Charlie')
    expect(names[1]).toContain('Test Person Delta')
  })

  it('after the PA confirms a date, the politician can approve the request', async () => {
    const user = userEvent.setup()
    await openAsPa()
    const dialog = await openDialog(user)
    await user.type(within(dialog).getByLabelText('New darshan date'), plusDays(4))
    await user.click(within(dialog).getByRole('button', { name: 'Save new date' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    document.body.innerHTML = ''
    renderScreen(<QueuePage />, 'politician')
    const heading = await screen.findByRole('heading', { name: 'Test Person Delta' })
    const card = heading.closest('[data-testid="request-card"]') as HTMLElement
    await user.click(within(card).getByRole('button', { name: 'Test Person Delta' }))
    expect(within(card).queryByText(/Waiting for the PA to confirm a new date/)).not.toBeInTheDocument()
    const approve = within(card).getByRole('button', { name: 'Approve' })
    expect(approve).toBeEnabled()
    await user.click(approve)
    const approveDialog = await screen.findByRole('dialog')
    await user.click(within(approveDialog).getByRole('button', { name: 'Approve' }))
    expect(await within(approveDialog).findByText(/Letter number/)).toBeInTheDocument()
    expect(getDb().requests.find((r) => r.id === 'r6')?.status).toBe('approved')
  })

  it('shows the server message if the save is refused and keeps the dialog open', async () => {
    const user = userEvent.setup()
    server.use(http.patch('*/api/requests/r6/dates', () => HttpResponse.json({ ok: false, error: { code: 'VALIDATION', message: 'Only a carried-over request that needs a new date can be changed.' } }, { status: 400 })))
    await openAsPa()
    const dialog = await openDialog(user)
    await user.type(within(dialog).getByLabelText('New darshan date'), plusDays(4))
    await user.click(within(dialog).getByRole('button', { name: 'Save new date' }))
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('Only a carried-over request that needs a new date can be changed.')
    expect(screen.getByRole('dialog')).toBe(dialog)
  })

  it('Cancel closes without saving', async () => {
    const user = userEvent.setup()
    await openAsPa()
    const dialog = await openDialog(user)
    await user.type(within(dialog).getByLabelText('New darshan date'), plusDays(4))
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(getDb().requests.find((r) => r.id === 'r6')?.needsNewDate).toBe(true)
  })
})
