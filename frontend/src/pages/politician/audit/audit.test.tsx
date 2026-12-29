import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { render } from '@testing-library/react'
import App, { createQueryClient } from '@/App'
import { getDb } from '@/mocks/db'
import { server } from '@/mocks/server'
import { renderScreen } from '@/test/render'
import { redactAadhaar } from '@/lib/redact-aadhaar'
import AuditPage from '.'

const open = async () => { renderScreen(<AuditPage />, 'politician'); await screen.findByText('PA signed in') }
const rows = () => within(screen.getByRole('table')).getAllByRole('row').slice(1)

describe('Audit log screen', () => {
  it('lists who, what, when and which record', async () => {
    await open()
    const row = rows().find((r) => r.textContent?.includes('Test Person Echo'))!
    expect(row).toHaveTextContent('Personal assistant')
    expect(row).toHaveTextContent('request.entered')
    expect(row).toHaveTextContent('r2')
    expect(row.textContent).toMatch(/\d{4}/) // a date and time
  })

  it('has no edit, delete or export control anywhere', async () => {
    await open()
    expect(screen.queryByRole('button', { name: /edit|delete|remove|clear|export|download/i })).not.toBeInTheDocument()
    expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual(['Previous', 'Next'])
  })

  it('filters by user', async () => {
    const user = userEvent.setup()
    getDb().audit.unshift({ id: 'ax', at: new Date().toISOString(), actor: 'politician', action: 'request.approved', recordId: 'r9', summary: 'Approved Test Person Zulu' })
    await open()
    await user.selectOptions(screen.getByLabelText('Who'), 'politician')
    await waitFor(() => expect(screen.queryByText('PA signed in')).not.toBeInTheDocument())
    expect(rows().every((r) => r.textContent?.includes('Politician'))).toBe(true)
    expect(screen.getByText('Approved Test Person Zulu')).toBeInTheDocument()
  })

  it('filters by action type', async () => {
    const user = userEvent.setup()
    await open()
    await user.selectOptions(screen.getByLabelText('What'), 'auth')
    await waitFor(() => expect(screen.queryByText(/Test Person Echo/)).not.toBeInTheDocument())
    expect(screen.getByText('PA signed in')).toBeInTheDocument()
  })

  it('filters by date range and shows an empty state when nothing matches', async () => {
    const user = userEvent.setup()
    await open()
    await user.type(screen.getByLabelText('From'), '2000-01-01')
    await user.type(screen.getByLabelText('To'), '2000-01-02')
    expect(await screen.findByText('Nothing matches these filters.')).toBeInTheDocument()
  })

  it('does not ask the server when the From date is after the To date, and says why', async () => {
    const user = userEvent.setup()
    await open()
    await user.type(screen.getByLabelText('From'), '2026-05-02')
    await user.type(screen.getByLabelText('To'), '2026-05-01')
    expect(await screen.findByRole('alert')).toHaveTextContent('The From date is after the To date.')
  })

  it('pages, and a filter change goes back to page 1', async () => {
    const user = userEvent.setup()
    for (let i = 0; i < 30; i++) getDb().audit.push({ id: `bulk${i}`, at: '2026-01-01T10:00:00.000Z', actor: 'pa', action: 'auth.login', recordId: null, summary: `Bulk entry ${i}` })
    await open()
    expect(screen.getByText('Page 1 of 2')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(await screen.findByText('Page 2 of 2')).toBeInTheDocument()
    await user.selectOptions(screen.getByLabelText('Who'), 'pa')
    expect(await screen.findByText('Page 1 of 2')).toBeInTheDocument()
  })

  it('never shows a full Aadhaar number, even if one reaches the screen', async () => {
    server.use(http.get('*/api/audit-log', () => HttpResponse.json({ ok: true, data: {
      items: [{ id: 'z', at: '2026-01-01T10:00:00.000Z', actor: 'pa', action: 'request.entered', recordId: null, summary: 'Entered 900000000001 and 9000 0000 0002' }],
      page: 1, pageSize: 25, total: 1,
    } })))
    renderScreen(<AuditPage />, 'politician')
    expect(await screen.findByText('Entered XXXX-XXXX-0001 and XXXX-XXXX-0002')).toBeInTheDocument()
    expect(document.body.textContent).not.toMatch(/\d{12}/)
  })

  it('shows the server error when the log cannot load', async () => {
    server.use(http.get('*/api/audit-log', () => HttpResponse.error()))
    renderScreen(<AuditPage />, 'politician')
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not reach the server')
  })
})

describe('redactAadhaar', () => {
  it('masks 12 digits however they are grouped and leaves other numbers alone', () => {
    expect(redactAadhaar('a 123456789012 b 1234-5678-9012 c 1234 5678 9012')).toBe('a XXXX-XXXX-9012 b XXXX-XXXX-9012 c XXXX-XXXX-9012')
    expect(redactAadhaar('Lr.No. 2026/0042, phone 9876543210')).toBe('Lr.No. 2026/0042, phone 9876543210')
  })
})

describe('the audit log address', () => {
  beforeEach(() => window.history.pushState({}, '', '/audit'))
  it('is refused for the PA with the Not allowed page, and the politician sees the log', async () => {
    getDb().session.role = 'pa'
    const pa = render(<App queryClient={createQueryClient()} />)
    expect(await screen.findByRole('heading', { name: 'Not allowed' })).toBeInTheDocument()
    expect(screen.queryByText('Audit log')).not.toBeInTheDocument()
    pa.unmount()
    getDb().session.role = 'politician'
    render(<App queryClient={createQueryClient()} />)
    expect(await screen.findByRole('heading', { name: 'Audit log' })).toBeInTheDocument()
  })
  it('has no link in the PA navigation', async () => {
    getDb().session.role = 'pa'
    window.history.pushState({}, '', '/pa/new')
    render(<App queryClient={createQueryClient()} />)
    expect(await screen.findByRole('navigation', { name: 'Main' })).not.toHaveTextContent('Audit')
  })
})
