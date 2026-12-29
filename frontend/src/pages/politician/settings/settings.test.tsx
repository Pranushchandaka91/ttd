import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { getDb } from '@/mocks/db'
import { server } from '@/mocks/server'
import { renderScreen } from '@/test/render'
import SettingsPage from '.'

const open = async () => { renderScreen(<SettingsPage />, 'politician'); await screen.findByLabelText('Party') }
const setNumber = async (user: ReturnType<typeof userEvent.setup>, label: string, value: string) => {
  const field = screen.getByLabelText(label)
  await user.clear(field)
  await user.type(field, value)
}
const lastAudit = () => getDb().audit[0]

beforeEach(() => {
  URL.createObjectURL = vi.fn(() => 'blob:preview')
  URL.revokeObjectURL = vi.fn()
})

describe('Settings: quotas, companions, week, term', () => {
  it('shows the current values and this week\'s usage', async () => {
    await open()
    expect(screen.getByLabelText('Party')).toHaveValue('4')
    expect(screen.getByLabelText('₹300 darshan')).toHaveValue('5')
    expect(screen.getByLabelText('Most companions on one letter')).toHaveValue('4')
    expect(screen.getByLabelText('The week starts on')).toHaveValue('monday')
    expect(screen.getByLabelText('Term starts')).toHaveValue('2024-06-12')
    expect(screen.getAllByText('0 used this week')).toHaveLength(3)
  })

  it('explains that raising a quota is how to approve more than the usual number', async () => {
    await open()
    expect(screen.getByText(/To approve more than the usual number in a week, raise the quota here/)).toBeInTheDocument()
  })

  it('saves a change, shows what it was and what it is now, and the server logs it', async () => {
    const user = userEvent.setup()
    await open()
    await setNumber(user, 'Party', '6')
    await user.selectOptions(screen.getByLabelText('The week starts on'), 'sunday')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))
    const status = await screen.findByText('Saved and recorded in the audit log')
    const list = status.closest('[role="status"]') as HTMLElement
    expect(list).toHaveTextContent('Party quota per week: 4 to 6')
    expect(list).toHaveTextContent('Week resets on: Monday to Sunday')
    expect(getDb().settings.quotas.party).toBe(6)
    expect(getDb().settings.resetDay).toBe('sunday')
    expect(lastAudit()).toMatchObject({ actor: 'politician', action: 'settings.changed' })
    // The form now shows the saved values.
    await waitFor(() => expect(screen.getByLabelText('Party')).toHaveValue('6'))
  })

  it('saving without a change says nothing changed', async () => {
    const user = userEvent.setup()
    await open()
    await user.click(screen.getByRole('button', { name: 'Save changes' }))
    expect(await screen.findByText('Nothing changed')).toBeInTheDocument()
  })

  it('changes the companion limit and the term dates', async () => {
    const user = userEvent.setup()
    await open()
    await setNumber(user, 'Most companions on one letter', '2')
    await user.clear(screen.getByLabelText('Term ends'))
    await user.type(screen.getByLabelText('Term ends'), '2030-01-01')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))
    await screen.findByText('Saved and recorded in the audit log')
    expect(getDb().settings.companionLimit).toBe(2)
    expect(getDb().settings.termEnd).toBe('2030-01-01')
  })

  it('warns when a quota is set below what is already used this week, and still lets him save', async () => {
    const user = userEvent.setup()
    getDb().session.role = 'politician'
    await fetch('http://localhost:3000/api/requests/r1/approve', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idempotencyKey: 'k1' }) })
    await open()
    const used = Number(screen.getByLabelText('Party').parentElement?.textContent?.match(/(\d+) used this week/)?.[1])
    expect(used).toBe(1)
    await setNumber(user, 'Party', '0')
    expect(await screen.findByRole('alert')).toHaveTextContent(/Party is set to 0 but \d+ are already used this week/)
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeEnabled()
  })

  it('blocks a quota that is not a whole number, and a term that ends before it starts', async () => {
    const user = userEvent.setup()
    await open()
    await setNumber(user, 'Party', '-1')
    expect(screen.getByRole('alert')).toHaveTextContent('Party quota must be a whole number, zero or more.')
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeDisabled()
    await setNumber(user, 'Party', '4')
    await user.clear(screen.getByLabelText('Term ends'))
    await user.type(screen.getByLabelText('Term ends'), '2020-01-01')
    expect(screen.getByRole('alert')).toHaveTextContent('The term must end after it starts.')
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeDisabled()
  })

  it('shows the server message when a save fails', async () => {
    const user = userEvent.setup()
    server.use(http.put('*/api/settings', () => HttpResponse.json({ ok: false, error: { code: 'VALIDATION_ERROR', message: 'Stubbed refusal.' } }, { status: 400 })))
    await open()
    await setNumber(user, 'Party', '5')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Stubbed refusal.')
    expect(screen.queryByText('Saved and recorded in the audit log')).not.toBeInTheDocument()
  })

  it('shows Try again when the settings cannot load', async () => {
    const user = userEvent.setup()
    server.use(http.get('*/api/settings', () => HttpResponse.error()))
    renderScreen(<SettingsPage />, 'politician')
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not reach the server')
    server.resetHandlers()
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByLabelText('Party')).toBeInTheDocument()
  })
})

describe('Settings: start a new term', () => {
  const fillDates = async (user: ReturnType<typeof userEvent.setup>) => {
    await user.type(screen.getByLabelText('New term starts'), '2029-06-12')
    await user.type(screen.getByLabelText('New term ends'), '2034-06-11')
  }

  it('is a separate action that stays disabled until valid dates are entered', async () => {
    const user = userEvent.setup()
    await open()
    const start = screen.getByRole('button', { name: /Start a new term/ })
    expect(start).toBeDisabled()
    await user.type(screen.getByLabelText('New term starts'), '2034-06-12')
    await user.type(screen.getByLabelText('New term ends'), '2029-06-11')
    expect(start).toBeDisabled()
    expect(screen.getAllByRole('alert').some((a) => a.textContent === 'The term must end after it starts.')).toBe(true)
  })

  it('asks for a typed confirmation that says what it clears and what it keeps', async () => {
    const user = userEvent.setup()
    await open()
    await fillDates(user)
    await user.click(screen.getByRole('button', { name: /Start a new term/ }))
    const dialog = await screen.findByRole('dialog')
    expect(dialog).toHaveTextContent('clears the once-per-term record for everyone')
    expect(dialog).toHaveTextContent('Old letters and history are kept')
    const confirm = within(dialog).getByRole('button', { name: 'Start new term' })
    expect(confirm).toBeDisabled()
    await user.type(within(dialog).getByLabelText(/Type "new term"/), 'new term')
    expect(confirm).toBeEnabled()
  })

  it('clears the once-per-term record, keeps history, and is logged', async () => {
    const user = userEvent.setup()
    await open()
    const lettersBefore = getDb().letters.length
    expect(getDb().people.some((p) => p.usedThisTerm)).toBe(true)
    await fillDates(user)
    await user.click(screen.getByRole('button', { name: /Start a new term/ }))
    const dialog = await screen.findByRole('dialog')
    await user.type(within(dialog).getByLabelText(/Type "new term"/), 'new term')
    await user.click(within(dialog).getByRole('button', { name: 'Start new term' }))
    expect(await screen.findByText(/A new term has started: 12 Jun 2029 to 11 Jun 2034/)).toBeInTheDocument()
    expect(getDb().people.some((p) => p.usedThisTerm)).toBe(false)
    expect(getDb().letters).toHaveLength(lettersBefore)
    expect(lastAudit().action).toBe('term.started')
    await waitFor(() => expect(screen.getByLabelText('Term starts')).toHaveValue('2029-06-12'))
  })

  it('cancel changes nothing', async () => {
    const user = userEvent.setup()
    await open()
    await fillDates(user)
    await user.click(screen.getByRole('button', { name: /Start a new term/ }))
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(getDb().settings.termStart).toBe('2024-06-12')
  })
})

describe('Settings: letterhead and signature', () => {
  const png = () => new File(['x'], 'fake.png', { type: 'image/png' })

  // jsdom's FormData cannot travel through Node's fetch, so the request is stubbed here. The real upload,
  // including the audit entry, is covered in the browser test (e2e/settings.spec.ts).
  it('previews the chosen image, then sends it as a file in a PUT and says so', async () => {
    const user = userEvent.setup()
    const seen: string[] = []
    server.use(http.put('*/api/settings/letterhead', ({ request }) => { seen.push(request.method); return HttpResponse.json({ ok: true, data: null }) }))
    await open()
    expect(screen.getByText(/No letterhead image yet/)).toBeInTheDocument()
    await user.upload(screen.getByLabelText('Letterhead image'), png())
    expect(screen.getByAltText('Preview of the chosen letterhead image')).toHaveAttribute('src', 'blob:preview')
    await user.click(screen.getByRole('button', { name: 'Upload letterhead image' }))
    expect(await screen.findByText('Letterhead image uploaded and recorded in the audit log.')).toBeInTheDocument()
    expect(seen).toEqual(['PUT'])
  })

  it('an upload does not wipe quota edits that have not been saved yet', async () => {
    const user = userEvent.setup()
    let reads = 0
    server.use(
      http.get('*/api/settings', () => { reads++; return HttpResponse.json({ ok: true, data: getDb().settings }) }),
      http.put('*/api/settings/letterhead', () => { getDb().settings.hasLetterhead = true; return HttpResponse.json({ ok: true, data: null }) }),
    )
    await open()
    await user.clear(screen.getByLabelText('Party'))
    await user.type(screen.getByLabelText('Party'), '9')
    await user.upload(screen.getByLabelText('Letterhead image'), png())
    await user.click(screen.getByRole('button', { name: 'Upload letterhead image' }))
    expect(await screen.findByText('Letterhead image uploaded and recorded in the audit log.')).toBeInTheDocument()
    await waitFor(() => expect(reads).toBeGreaterThanOrEqual(2)) // the settings really were reloaded
    expect(screen.getByLabelText('Party')).toHaveValue('9')
  })

  it('shows the server message when an upload is refused', async () => {
    const user = userEvent.setup()
    server.use(http.put('*/api/settings/signature', () => HttpResponse.json({ ok: false, error: { code: 'VALIDATION_ERROR', message: 'That image is too large.' } }, { status: 400 })))
    await open()
    await user.upload(screen.getByLabelText('Signature image'), png())
    await user.click(screen.getByRole('button', { name: 'Upload signature image' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('That image is too large.')
    expect(screen.queryByText(/uploaded and recorded/)).not.toBeInTheDocument()
  })

  it('signature says the real one is loaded at launch and is never shown again', async () => {
    await open()
    expect(screen.getByText(/real signature is loaded at launch, never before/)).toBeInTheDocument()
    expect(screen.getByText(/never shown again after upload/)).toBeInTheDocument()
  })

  it('refuses a file that is not an image, and upload stays off until a file is chosen', async () => {
    const user = userEvent.setup({ applyAccept: false })
    await open()
    const upload = screen.getByRole('button', { name: 'Upload signature image' })
    expect(upload).toBeDisabled()
    await user.upload(screen.getByLabelText('Signature image'), new File(['x'], 'notes.txt', { type: 'text/plain' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Choose an image file.')
    expect(upload).toBeDisabled()
    expect(screen.queryByAltText(/Preview/)).not.toBeInTheDocument()
  })
})

describe('Settings: who can open it', () => {
  it('the server refuses the PA', async () => {
    renderScreen(<SettingsPage />, 'pa')
    expect(await screen.findByRole('alert')).toHaveTextContent(/not allowed|permission|forbidden/i)
  })
})
