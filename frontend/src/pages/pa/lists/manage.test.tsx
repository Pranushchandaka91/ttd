import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { getDb } from '@/mocks/db'
import { server } from '@/mocks/server'
import { renderScreen } from '@/test/render'
import ListsPage from '.'

const open = async () => { renderScreen(<ListsPage manage />, 'politician'); await screen.findByText('Test Person Alpha') }
const rowOf = (name: string) => screen.getByText(name).closest('tr') as HTMLElement
const person = (name: string) => getDb().people.find((p) => p.name === name)!
const lastAudit = () => getDb().audit[0]

describe('Politician manages lists', () => {
  it('shows Add, and Edit and Remove on each row', async () => {
    await open()
    expect(screen.getByRole('button', { name: 'Add a person' })).toBeInTheDocument()
    expect(within(rowOf('Test Person Alpha')).getByRole('button', { name: 'Edit Test Person Alpha' })).toBeInTheDocument()
    expect(within(rowOf('Test Person Alpha')).getByRole('button', { name: 'Remove Test Person Alpha' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Suggest a person' })).not.toBeInTheDocument()
  })

  it('adds a Party person who is confirmed straight away, and logs it', async () => {
    const user = userEvent.setup()
    await open()
    await user.click(screen.getByRole('button', { name: 'Add a person' }))
    const dialog = await screen.findByRole('dialog')
    await user.type(within(dialog).getByLabelText('Name'), 'Test Added Lima')
    await user.click(within(dialog).getByRole('button', { name: 'ZPTC' }))
    await user.type(within(dialog).getByLabelText('Mandal or village'), 'Test Mandal')
    await user.type(within(dialog).getByLabelText('Phone'), '9222222222')
    await user.type(within(dialog).getByLabelText('Aadhaar number'), '888877776666')
    await user.click(within(dialog).getByRole('button', { name: 'Add person' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(person('Test Added Lima').status).toBe('confirmed')
    expect(rowOf('Test Added Lima')).toHaveTextContent('XXXX-XXXX-6666')
    expect(lastAudit().action).toBe('list.added')
    expect(document.body.textContent).not.toContain('888877776666')
  })

  it('adds a Friends & Family person with a relation', async () => {
    const user = userEvent.setup()
    await open()
    await user.click(screen.getByRole('tab', { name: 'Friends & Family' }))
    await screen.findByText('Test Family Hotel')
    await user.click(screen.getByRole('button', { name: 'Add a person' }))
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).queryByLabelText('Mandal or village')).not.toBeInTheDocument()
    await user.type(within(dialog).getByLabelText('Name'), 'Test Family Mike')
    await user.type(within(dialog).getByLabelText('Relation'), 'Uncle')
    await user.type(within(dialog).getByLabelText('Phone'), '9333333333')
    await user.type(within(dialog).getByLabelText('Aadhaar number'), '777766665555')
    await user.click(within(dialog).getByRole('button', { name: 'Add person' }))
    expect(await screen.findByText('Test Family Mike')).toBeInTheDocument()
    expect(rowOf('Test Family Mike')).toHaveTextContent('Uncle')
    expect(person('Test Family Mike').list).toBe('friends-family')
  })

  it('validates the add form before sending anything', async () => {
    const user = userEvent.setup()
    await open()
    await user.click(screen.getByRole('button', { name: 'Add a person' }))
    const dialog = await screen.findByRole('dialog')
    await user.click(within(dialog).getByRole('button', { name: 'Add person' }))
    for (const m of ['Enter the name', 'Choose a role', 'Enter the mandal or village', 'Enter a 10-digit mobile number', 'Aadhaar must be 12 digits']) {
      expect(within(dialog).getByText(m)).toBeInTheDocument()
    }
    expect(getDb().audit[0].action).not.toBe('list.added')
  })

  it('edit shows the Aadhaar masked with no way to read it, and saves other changes without touching it', async () => {
    const user = userEvent.setup()
    await open()
    const before = person('Test Person Alpha').aadhaarFull
    await user.click(within(rowOf('Test Person Alpha')).getByRole('button', { name: 'Edit Test Person Alpha' }))
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByText('XXXX-XXXX-0001')).toBeInTheDocument()
    expect(within(dialog).queryByLabelText('Aadhaar number')).not.toBeInTheDocument()
    await user.clear(within(dialog).getByLabelText('Phone'))
    await user.type(within(dialog).getByLabelText('Phone'), '9444444444')
    await user.click(within(dialog).getByRole('button', { name: 'Save changes' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(person('Test Person Alpha').phone).toBe('9444444444')
    expect(person('Test Person Alpha').aadhaarFull).toBe(before)
    expect(lastAudit().action).toBe('list.edited')
    expect(rowOf('Test Person Alpha')).toHaveTextContent('9444444444')
  })

  it('Cancel closes the edit form without saving', async () => {
    const user = userEvent.setup()
    await open()
    await user.click(within(rowOf('Test Person Alpha')).getByRole('button', { name: 'Edit Test Person Alpha' }))
    const dialog = await screen.findByRole('dialog')
    await user.clear(within(dialog).getByLabelText('Name'))
    await user.type(within(dialog).getByLabelText('Name'), 'Changed Name')
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(person('Test Person Alpha')).toBeDefined()
    expect(getDb().audit[0].action).not.toBe('list.edited')
  })

  it('the Aadhaar number can be replaced but is never revealed, and the PATCH carries only the new number then', async () => {
    const user = userEvent.setup()
    const bodies: Record<string, unknown>[] = []
    server.use(http.patch('*/api/lists/party/people/p1', async ({ request }) => {
      bodies.push((await request.clone().json()) as Record<string, unknown>)
      return HttpResponse.json({ ok: true, data: { ...person('Test Person Alpha'), aadhaarFull: undefined, aadhaarMasked: 'XXXX-XXXX-4321' } })
    }))
    await open()
    await user.click(within(rowOf('Test Person Alpha')).getByRole('button', { name: 'Edit Test Person Alpha' }))
    const dialog = await screen.findByRole('dialog')
    await user.click(within(dialog).getByRole('button', { name: 'Replace Aadhaar number' }))
    const field = within(dialog).getByLabelText('Aadhaar number')
    expect(field).toHaveAttribute('type', 'password')
    expect(field).toHaveValue('')
    await user.type(field, '111122224321')
    await user.click(within(dialog).getByRole('button', { name: 'Save changes' }))
    await waitFor(() => expect(bodies).toHaveLength(1))
    expect(bodies[0].aadhaar).toBe('111122224321')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(document.body.textContent).not.toContain('111122224321')
  })

  it('an unreplaced Aadhaar is not sent at all', async () => {
    const user = userEvent.setup()
    const bodies: Record<string, unknown>[] = []
    server.use(http.patch('*/api/lists/party/people/p1', async ({ request }) => {
      bodies.push((await request.clone().json()) as Record<string, unknown>)
      return HttpResponse.json({ ok: true, data: { ...person('Test Person Alpha') } })
    }))
    await open()
    await user.click(within(rowOf('Test Person Alpha')).getByRole('button', { name: 'Edit Test Person Alpha' }))
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Save changes' }))
    await waitFor(() => expect(bodies).toHaveLength(1))
    expect(bodies[0]).not.toHaveProperty('aadhaar')
  })

  it('the edit endpoint is a partial update: only the fields sent change, and an empty edit is refused', async () => {
    getDb().session.role = 'politician'
    const patch = (body: unknown) => fetch('http://localhost:3000/api/lists/party/people/p1', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    const before = getDb().people.find((p) => p.id === 'p1')!
    const { aadhaarMasked, aadhaarFull, name } = before
    const res = await patch({ phone: '9123456789' })
    expect(res.status).toBe(200)
    expect(getDb().people.find((p) => p.id === 'p1')).toMatchObject({ phone: '9123456789', name, aadhaarMasked, aadhaarFull })
    expect((await patch({})).status).toBe(400)
  })

  it('remove asks first, says what it means, and Cancel changes nothing', async () => {
    const user = userEvent.setup()
    await open()
    await user.click(within(rowOf('Test Person Bravo')).getByRole('button', { name: 'Remove Test Person Bravo' }))
    const dialog = await screen.findByRole('dialog')
    expect(dialog).toHaveTextContent('They will no longer be eligible')
    expect(dialog).toHaveTextContent('Letters already issued and past history are kept')
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(person('Test Person Bravo')).toBeDefined()
  })

  it('confirming a removal takes the person off the list and logs it', async () => {
    const user = userEvent.setup()
    await open()
    await user.click(within(rowOf('Test Person Bravo')).getByRole('button', { name: 'Remove Test Person Bravo' }))
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Remove Test Person Bravo' }))
    await waitFor(() => expect(screen.queryByText('Test Person Bravo')).not.toBeInTheDocument())
    expect(getDb().people.find((p) => p.name === 'Test Person Bravo')).toBeUndefined()
    expect(lastAudit().action).toBe('list.removed')
  })

  it('a failed removal shows the server message and keeps the person', async () => {
    const user = userEvent.setup()
    server.use(http.delete('*/api/lists/party/people/p2', () => HttpResponse.json({ ok: false, error: { code: 'INTERNAL', message: 'Stubbed failure.' } }, { status: 500 })))
    await open()
    await user.click(within(rowOf('Test Person Bravo')).getByRole('button', { name: 'Remove Test Person Bravo' }))
    const dialog = await screen.findByRole('dialog')
    await user.click(within(dialog).getByRole('button', { name: 'Remove Test Person Bravo' }))
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('Stubbed failure.')
    expect(person('Test Person Bravo')).toBeDefined()
  })
})

describe('Politician pending suggestions', () => {
  const waiting = () => screen.findByRole('table', { name: 'Pending suggestions' })

  it('lists the PA\'s suggestions with Confirm and Reject', async () => {
    await open()
    const table = await waiting()
    expect(within(table).getByText('Test Person Foxtrot')).toBeInTheDocument()
    expect(within(table).getByRole('button', { name: 'Confirm Test Person Foxtrot' })).toBeInTheDocument()
    expect(within(table).getByRole('button', { name: 'Reject Test Person Foxtrot' })).toBeInTheDocument()
    expect(within(table).getAllByText('XXXX-XXXX-0006').length).toBeGreaterThan(0)
  })

  it('Confirm moves the person into the live Party list', async () => {
    const user = userEvent.setup()
    await open()
    await user.click(within(await waiting()).getByRole('button', { name: 'Confirm Test Person Foxtrot' }))
    await waitFor(() => expect(screen.queryByRole('table', { name: 'Pending suggestions' })).not.toBeInTheDocument())
    expect(person('Test Person Foxtrot').status).toBe('confirmed')
    expect(rowOf('Test Person Foxtrot')).not.toHaveTextContent('Pending')
    expect(lastAudit().action).toBe('list.confirmed')
  })

  it('Reject removes the suggestion', async () => {
    const user = userEvent.setup()
    await open()
    await user.click(within(await waiting()).getByRole('button', { name: 'Reject Test Person Foxtrot' }))
    await waitFor(() => expect(screen.queryByText('Test Person Foxtrot')).not.toBeInTheDocument())
    expect(getDb().people.find((p) => p.name === 'Test Person Foxtrot')).toBeUndefined()
    expect(lastAudit().action).toBe('list.rejected')
  })

  it('shows the server message if a decision fails', async () => {
    const user = userEvent.setup()
    server.use(http.post('*/api/lists/party/suggestions/p6/confirm', () => HttpResponse.json({ ok: false, error: { code: 'NOT_FOUND', message: 'Suggestion not found.' } }, { status: 404 })))
    await open()
    await user.click(within(await waiting()).getByRole('button', { name: 'Confirm Test Person Foxtrot' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Suggestion not found.')
  })
})

describe('Who may manage lists', () => {
  it('the PA sees no management controls on the same page', async () => {
    renderScreen(<ListsPage />, 'pa')
    await screen.findByText('Test Person Alpha')
    expect(screen.queryByRole('button', { name: /^(Edit|Remove|Confirm|Reject|Add a person)/ })).not.toBeInTheDocument()
  })

  it('the server mock refuses every list change from the PA with 403', async () => {
    getDb().session.role = 'pa'
    const call = (method: string, path: string) => fetch(`http://localhost:3000/api/lists/${path}`, { method, headers: { 'Content-Type': 'application/json' }, body: method === 'DELETE' || path.endsWith('confirm') || path.endsWith('reject') ? undefined : '{}' })
    const statuses = await Promise.all([
      call('POST', 'party/people'), call('PATCH', 'party/people/p1'), call('DELETE', 'party/people/p1'),
      call('POST', 'party/suggestions/p6/confirm'), call('POST', 'party/suggestions/p6/reject'),
    ].map(async (r) => (await r).status))
    expect(statuses).toEqual([403, 403, 403, 403, 403])
    expect(person('Test Person Alpha')).toBeDefined()
  })
})
