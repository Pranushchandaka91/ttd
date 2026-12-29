import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { getDb } from '@/mocks/db'
import { server } from '@/mocks/server'
import { renderScreen } from '@/test/render'
import ListsPage from '.'

describe('PA lists view', () => {
  it('shows the Party list with role, place, phone and masked Aadhaar', async () => {
    renderScreen(<ListsPage />)
    const row = (await screen.findByText('Test Person Alpha')).closest('tr')!
    expect(row).toHaveTextContent('XXXX-XXXX-0001')
    expect(screen.getByRole('columnheader', { name: 'Mandal or village' })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Role' })).toBeInTheDocument()
  })

  it('switches to Friends & Family with a Relation column', async () => {
    const user = userEvent.setup()
    renderScreen(<ListsPage />)
    await screen.findByText('Test Person Alpha')
    await user.click(screen.getByRole('tab', { name: 'Friends & Family' }))
    expect(await screen.findByText('Test Family Hotel')).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Relation' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Suggest a person' })).not.toBeInTheDocument()
  })

  it('filters by name', async () => {
    const user = userEvent.setup()
    renderScreen(<ListsPage />)
    await screen.findByText('Test Person Alpha')
    await user.type(screen.getByLabelText('Filter by name or phone'), 'bravo')
    await user.click(screen.getByRole('button', { name: 'Filter' }))
    await waitFor(() => expect(screen.queryByText('Test Person Alpha')).not.toBeInTheDocument())
    expect(screen.getByText('Test Person Bravo')).toBeInTheDocument()
  })

  it('refuses a filter that looks like an Aadhaar number, so it never reaches a URL', async () => {
    const user = userEvent.setup()
    renderScreen(<ListsPage />)
    await screen.findByText('Test Person Alpha')
    await user.type(screen.getByLabelText('Filter by name or phone'), '123412341234')
    await user.click(screen.getByRole('button', { name: 'Filter' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Use Search to look up an Aadhaar number')
  })

  it('has no add, edit or remove control for the PA', async () => {
    renderScreen(<ListsPage />)
    await screen.findByText('Test Person Alpha')
    const buttons = screen.getAllByRole('button').map((b) => b.textContent)
    expect(buttons.some((t) => /edit|delete|remove|add person/i.test(t ?? ''))).toBe(false)
    expect(screen.queryAllByRole('checkbox')).toHaveLength(0)
  })

  it('suggest validates, hides the Aadhaar as typed, and shows the person as pending', async () => {
    const user = userEvent.setup()
    renderScreen(<ListsPage />)
    await screen.findByText('Test Person Alpha')
    await user.click(screen.getByRole('button', { name: 'Suggest a person' }))
    const dialog = await screen.findByRole('dialog')
    await user.click(within(dialog).getByRole('button', { name: 'Send suggestion' }))
    expect(within(dialog).getByText('Enter the name')).toBeInTheDocument()
    expect(within(dialog).getByText('Aadhaar must be 12 digits')).toBeInTheDocument()

    expect(within(dialog).getByLabelText('Aadhaar number')).toHaveAttribute('type', 'password')
    await user.type(within(dialog).getByLabelText('Name'), 'Test Suggested Kilo')
    await user.click(within(dialog).getByRole('button', { name: 'MPTC' }))
    await user.type(within(dialog).getByLabelText('Mandal or village'), 'Test Mandal')
    await user.type(within(dialog).getByLabelText('Phone'), '9111111111')
    await user.type(within(dialog).getByLabelText('Aadhaar number'), '999988887777')
    await user.click(within(dialog).getByRole('button', { name: 'Send suggestion' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(getDb().people.some((p) => p.name === 'Test Suggested Kilo' && p.status === 'pending')).toBe(true)
    const waiting = (await screen.findByText('Test Suggested Kilo')).closest('tr')!
    expect(waiting).toHaveTextContent('Pending, awaiting confirmation')
    expect(waiting).toHaveTextContent(/XXXX-XXXX-7777/)
    expect(screen.getByRole('heading', { name: 'Waiting for the politician' })).toBeInTheDocument()
    expect(document.body.textContent).not.toContain('999988887777')
    expect(JSON.stringify(sessionStorage)).not.toContain('999988887777')
  })

  it('forgets the typed Aadhaar number when the send fails', async () => {
    const user = userEvent.setup()
    server.use(http.post('*/api/lists/party/suggestions', () => HttpResponse.error()))
    renderScreen(<ListsPage />)
    await screen.findByText('Test Person Alpha')
    await user.click(screen.getByRole('button', { name: 'Suggest a person' }))
    const dialog = await screen.findByRole('dialog')
    await user.type(within(dialog).getByLabelText('Name'), 'Test Suggested Kilo')
    await user.click(within(dialog).getByRole('button', { name: 'MPTC' }))
    await user.type(within(dialog).getByLabelText('Mandal or village'), 'Test Mandal')
    await user.type(within(dialog).getByLabelText('Phone'), '9111111111')
    await user.type(within(dialog).getByLabelText('Aadhaar number'), '999988887777')
    await user.click(within(dialog).getByRole('button', { name: 'Send suggestion' }))
    expect(await within(dialog).findByText('Enter the Aadhaar number again')).toBeInTheDocument()
    expect(within(dialog).getByLabelText('Aadhaar number')).toHaveValue('')
    expect(within(dialog).getByLabelText('Name')).toHaveValue('Test Suggested Kilo')
  })

  it('a typed Aadhaar number in the filter box is cleared, not kept in the field', async () => {
    const user = userEvent.setup()
    renderScreen(<ListsPage />)
    await screen.findByText('Test Person Alpha')
    const box = screen.getByLabelText('Filter by name or phone')
    await user.type(box, '1234 1234 1234')
    await user.click(screen.getByRole('button', { name: 'Filter' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Use Search')
    expect(box).toHaveValue('')
  })

  it('reopening the dialog starts empty', async () => {
    const user = userEvent.setup()
    renderScreen(<ListsPage />)
    await screen.findByText('Test Person Alpha')
    await user.click(screen.getByRole('button', { name: 'Suggest a person' }))
    await user.type(await screen.findByLabelText('Name'), 'Half typed')
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await user.click(screen.getByRole('button', { name: 'Suggest a person' }))
    expect(await screen.findByLabelText('Name')).toHaveValue('')
  })
})
