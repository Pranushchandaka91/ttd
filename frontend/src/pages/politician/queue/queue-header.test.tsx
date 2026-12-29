import { screen, within } from '@testing-library/react'
import { getDb } from '@/mocks/db'
import { renderScreen } from '@/test/render'
import QueuePage from '.'

describe('Approvals page header', () => {
  it('has the page title and says how many people are waiting', async () => {
    renderScreen(<QueuePage />, 'politician')
    expect(await screen.findByRole('heading', { level: 1, name: 'Approvals' })).toBeInTheDocument()
    expect(screen.getByText('6 people are waiting for a decision across 3 categories.')).toBeInTheDocument()
  })

  it('counts only categories that have someone waiting, because the server sends empty ones too', async () => {
    // Leave only Party with waiting requests: the other two categories still come back, empty.
    for (const r of getDb().requests) if (r.category !== 'party') r.status = 'rejected'
    renderScreen(<QueuePage />, 'politician')
    expect(await screen.findByText(/people are waiting for a decision across 1 category\./)).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(3)
  })

  it('shows each category as a labelled card with how many are waiting in it', async () => {
    renderScreen(<QueuePage />, 'politician')
    const party = await screen.findByRole('region', { name: 'Party' })
    expect(within(party).getByText('4 waiting')).toBeInTheDocument()
    expect(within(screen.getByRole('region', { name: 'Friends & Family' })).getByText('1 waiting')).toBeInTheDocument()
  })
})
