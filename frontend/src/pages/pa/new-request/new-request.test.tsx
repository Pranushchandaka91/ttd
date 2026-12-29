import { fireEvent, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderScreen } from '@/test/render'
import { setPrefill, type Prefill } from '@/lib/prefill'
import NewRequestPage from '.'

const future = new Date(Date.now() + 10 * 86_400_000).toISOString().slice(0, 10)

async function fillAndCheck(user: ReturnType<typeof userEvent.setup>, prefill: Prefill, extra?: () => Promise<void>) {
  setPrefill({ cellNumber: '9000000000', ...prefill })
  renderScreen(<NewRequestPage />)
  if (extra) await extra()
  fireEvent.change(screen.getByLabelText('Darshan date'), { target: { value: future } })
  await user.click(screen.getByRole('button', { name: 'VIP break darshanam' }))
  await user.click(screen.getByRole('button', { name: 'Check eligibility' }))
}

describe('New request: form and eligibility result', () => {
  it('Eligible party member: flag, quota in words, plain Submit', async () => {
    const user = userEvent.setup()
    await fillAndCheck(user, { personId: 'p2', personLabel: 'Test Person', category: 'party' })
    const panel = await screen.findByLabelText('Eligibility result')
    expect(within(panel).getByText('Eligible')).toBeInTheDocument()
    expect(panel).toHaveTextContent('4 of 4 slots left')
    expect(within(panel).getByRole('button', { name: 'Submit request' })).toBeInTheDocument()
  })

  it('Not on party list: Not eligible with the reason, and the PA can still submit', async () => {
    const user = userEvent.setup()
    await fillAndCheck(user, { category: 'party' }, async () => {
      await user.type(screen.getByLabelText('Name'), 'Nobody Here')
      await user.type(screen.getByLabelText('Aadhaar number'), '900000000099')
    })
    const panel = await screen.findByLabelText('Eligibility result')
    expect(within(panel).getByText('Not eligible')).toBeInTheDocument()
    expect(within(panel).getByText('Not on party list')).toBeInTheDocument()
    expect(within(panel).getByText(/flagged Not eligible/)).toBeInTheDocument()
    expect(within(panel).getByRole('button', { name: 'Submit as Not eligible' })).toBeInTheDocument()
  })

  it('Already received a letter: the real date is in the reason', async () => {
    const user = userEvent.setup()
    await fillAndCheck(user, { personId: 'f2', personLabel: 'F2', category: 'friends_family' })
    expect(await screen.findByText('Already received a letter on 20 Feb 2026')).toBeInTheDocument()
  })

  it('New Friends & Family does not block', async () => {
    const user = userEvent.setup()
    await fillAndCheck(user, { category: 'friends_family' }, async () => {
      await user.type(screen.getByLabelText('Name'), 'Someone New')
      await user.type(screen.getByLabelText('Aadhaar number'), '900000000098')
    })
    const panel = await screen.findByLabelText('Eligibility result')
    expect(within(panel).getByText('Eligible')).toBeInTheDocument()
    expect(within(panel).getByText('New Friends & Family')).toBeInTheDocument()
  })

  it('the result is read-only: nothing in it can be edited', async () => {
    const user = userEvent.setup()
    await fillAndCheck(user, { personId: 'p2', personLabel: 'T', category: 'party' })
    const panel = await screen.findByLabelText('Eligibility result')
    expect(within(panel).queryAllByRole('textbox')).toHaveLength(0)
    expect(within(panel).queryAllByRole('combobox')).toHaveLength(0)
    expect(within(panel).queryAllByRole('checkbox')).toHaveLength(0)
    expect(within(panel).queryAllByRole('radio')).toHaveLength(0)
    expect(within(panel).getAllByRole('button')).toHaveLength(1) // only Submit
  })

  it('a duplicate in the same week is refused with its reason, also at submit', async () => {
    const user = userEvent.setup()
    await fillAndCheck(user, { personId: 'p5', personLabel: 'P5', category: 'party' })
    const panel = await screen.findByLabelText('Eligibility result')
    expect(within(panel).getByText('Not eligible')).toBeInTheDocument()
    await user.click(within(panel).getByRole('button', { name: 'Submit as Not eligible' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Already requested this week')
  })

  it('submitting confirms, and clears the form so no Aadhaar number is kept', async () => {
    const user = userEvent.setup()
    await fillAndCheck(user, { category: 'party' }, async () => {
      await user.type(screen.getByLabelText('Name'), 'Clear Me')
      await user.type(screen.getByLabelText('Aadhaar number'), '900000000097')
    })
    await user.click(await screen.findByRole('button', { name: 'Submit as Not eligible' }))
    expect(await screen.findByText('Request sent to the politician')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Enter another request' }))
    expect(screen.getByLabelText('Aadhaar number')).toHaveValue('')
    expect(JSON.stringify({ ...sessionStorage })).not.toContain('900000000097')
    expect(JSON.stringify({ ...localStorage })).not.toContain('900000000097')
  })

  it('shows field errors and does not call the server for an invalid form', async () => {
    const user = userEvent.setup()
    renderScreen(<NewRequestPage />)
    await user.click(screen.getByRole('button', { name: 'Check eligibility' }))
    expect(await screen.findByText('Choose the darshan date')).toBeInTheDocument()
    expect(screen.getByText('Enter a 10-digit mobile number')).toBeInTheDocument()
    expect(screen.queryByLabelText('Eligibility result')).not.toBeInTheDocument()
  })

  it('editing after a result hides the stale result', async () => {
    const user = userEvent.setup()
    await fillAndCheck(user, { personId: 'p2', personLabel: 'T', category: 'party' })
    await screen.findByLabelText('Eligibility result')
    await user.clear(screen.getByLabelText('Cell number'))
    expect(screen.queryByLabelText('Eligibility result')).not.toBeInTheDocument()
  })
})

describe('New request: the politician can enter requests too', () => {
  it('checks eligibility and sends a request that then waits in the queue', async () => {
    const user = userEvent.setup()
    setPrefill({ cellNumber: '9000000000', personId: 'p2', personLabel: 'Test Person', category: 'party' })
    renderScreen(<NewRequestPage />, 'politician', '/new')
    fireEvent.change(screen.getByLabelText('Darshan date'), { target: { value: future } })
    await user.click(screen.getByRole('button', { name: 'VIP break darshanam' }))
    await user.click(screen.getByRole('button', { name: 'Check eligibility' }))
    const panel = await screen.findByLabelText('Eligibility result')
    expect(within(panel).getByText('Eligible')).toBeInTheDocument()
    await user.click(within(panel).getByRole('button', { name: 'Submit request' }))
    expect(await screen.findByText('Request sent to the politician')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'View history' })).toHaveAttribute('href', '/history')
  })
})
