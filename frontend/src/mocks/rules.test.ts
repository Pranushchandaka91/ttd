import { getDb } from './db'
import { samplePdf } from './http'

async function call(method: string, url: string, body?: unknown) {
  const res = await fetch(`http://localhost:3000/api${url}`, {
    method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined,
  })
  const isJson = res.headers.get('content-type')?.includes('json')
  return { status: res.status, json: isJson ? await res.json() : null, res }
}
const as = (role: 'pa' | 'politician' | null) => { getDb().session.role = role }
const future = (n = 10) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10)
const base = { cellNumber: '9000000000', darshanDate: future(), companions: 1, darshanType: 'vip_break' }
const check = async (body: object) => (await call('POST', '/requests/check', { ...base, ...body })).json.data

describe('mock eligibility reasons (spec user flow step 4 and 5)', () => {
  beforeEach(() => as('pa'))

  it('party member on the list is eligible', async () => {
    expect((await check({ category: 'party', personId: 'p2' })).reasonCode).toBe('OK')
  })
  it('someone not on the party list is Not eligible with the reason', async () => {
    const r = await check({ category: 'party', newPerson: { name: 'Nobody Here', aadhaar: '900000000099' } })
    expect(r).toMatchObject({ flag: 'not_eligible', reasonCode: 'NOT_ON_PARTY_LIST', reason: 'Not on party list' })
  })
  it('already received a letter this term shows the date', async () => {
    const r = await check({ category: 'friends_family', personId: 'f2' })
    expect(r).toMatchObject({ flag: 'not_eligible', reasonCode: 'ALREADY_RECEIVED_THIS_TERM' })
    expect(r.reason).toBe('Already received a letter on 20 Feb 2026')
  })
  it('a person who already has a request this week is blocked as a duplicate (default X8)', async () => {
    const r = await check({ category: 'party', personId: 'p5' })
    expect(r).toMatchObject({ flag: 'not_eligible', reasonCode: 'DUPLICATE_THIS_WEEK' })
    const submit = await call('POST', '/requests', { ...base, category: 'party', personId: 'p5' })
    expect(submit.status).toBe(409)
    expect(submit.json.error.code).toBe('DUPLICATE_THIS_WEEK')
  })
  it('a new Friends & Family person is eligible and flagged new', async () => {
    const r = await check({ category: 'friends_family', newPerson: { name: 'Someone New', aadhaar: '900000000098' } })
    expect(r).toMatchObject({ flag: 'eligible', reasonCode: 'NEW_FRIENDS_FAMILY', newFriendsFamily: true })
  })
  it('a pending party suggestion is not usable until confirmed', async () => {
    expect((await check({ category: 'party', personId: 'p6' })).reasonCode).toBe('SUGGESTION_PENDING')
  })
  it('quota is reported separately from eligibility (default Q1)', async () => {
    const r = await check({ category: 'party', personId: 'p2' })
    expect(r.quota).toMatchObject({ category: 'party', limit: 4, used: 0, left: 4 })
  })
  it('rejects a bad request with a validation error', async () => {
    const r = await call('POST', '/requests/check', { ...base, category: 'party', personId: 'p2', companions: 99 })
    expect(r.status).toBe(400)
    expect(r.json.error.code).toBe('VALIDATION_ERROR')
  })
})

describe('mock approval (P5 behaviour the screens depend on)', () => {
  it('the last slot can be taken once; the second approval gets QUOTA_EXHAUSTED', async () => {
    as('politician')
    getDb().settings.quotas.party = 1
    const first = await call('POST', '/requests/r1/approve', {})
    expect(first.status).toBe(200)
    expect(first.json.data.letter.number).toMatch(/^Lr\.No\. MOCK-0001/)
    const second = await call('POST', '/requests/r5/approve', {})
    expect(second.status).toBe(409)
    expect(second.json.error.code).toBe('QUOTA_EXHAUSTED')
  })
  it('a repeated idempotency key does not approve twice', async () => {
    as('politician')
    const a = await call('POST', '/requests/r1/approve', { idempotencyKey: 'k1' })
    const b = await call('POST', '/requests/r1/approve', { idempotencyKey: 'k1' })
    expect(b.status).toBe(200)
    expect(b.json.data.letter.id).toBe(a.json.data.letter.id)
    expect(getDb().letters).toHaveLength(1)
  })
  it('Approve refuses a Not eligible request, and Approve anyway needs a reason', async () => {
    as('politician')
    expect((await call('POST', '/requests/r2/approve', {})).status).toBe(400)
    expect((await call('POST', '/requests/r2/approve-anyway', { reason: '' })).status).toBe(400)
    expect((await call('POST', '/requests/r2/approve-anyway', { reason: 'Senior leader' })).status).toBe(200)
  })
  it('a request waiting for a new date cannot be approved until the PA confirms one', async () => {
    as('politician')
    expect((await call('POST', '/requests/r6/approve', {})).status).toBe(400)
    as('pa')
    expect((await call('PATCH', '/requests/r6/dates', { darshanDate: future(14) })).status).toBe(200)
    as('politician')
    expect((await call('POST', '/requests/r6/approve', {})).status).toBe(200)
  })
  it('approving a new Friends & Family person adds them to that list', async () => {
    as('politician')
    await call('POST', '/requests/r3/approve', {})
    const ff = getDb().people.filter((p) => p.list === 'friends-family' && p.name === 'Test Newcomer India')
    expect(ff).toHaveLength(1)
    expect(ff[0].usedThisTerm).toBe(true)
  })
  it('cancelling keeps the number, returns the slot and the once-per-term record', async () => {
    as('politician')
    const { json } = await call('POST', '/requests/r1/approve', {})
    const letter = json.data.letter
    expect((await call('POST', `/letters/${letter.id}/cancel`, { reason: 'Pilgrim withdrew' })).status).toBe(200)
    const after = getDb().letters[0]
    expect(after).toMatchObject({ status: 'cancelled', number: letter.number })
    expect(getDb().people.find((p) => p.id === 'p1')?.usedThisTerm).toBe(false)
    const q = (await call('GET', '/requests/queue')).json.data
    expect(q.groups.find((g: { category: string }) => g.category === 'party').quota.left).toBe(4)
    expect((await call('GET', `/letters/${letter.id}/pdf`)).status).toBe(409)
  })
})

describe('mock week end', () => {
  it('carries over eligible requests whose quota ran out, once', async () => {
    as('politician')
    getDb().settings.quotas.party = 0
    const first = (await call('POST', '/__mock/week-end')).json.data.carried
    expect(first).toEqual(expect.arrayContaining(['r1', 'r3'].filter((id) => id === 'r1')))
    expect(first).not.toContain('r2') // Not eligible requests are never carried over
    const priority = (await call('GET', '/priority-list')).json.data
    expect(priority.map((r: { id: string }) => r.id)).toContain('r1')
    const again = (await call('POST', '/__mock/week-end')).json.data.carried
    expect(again.filter((id: string) => first.includes(id)).length).toBe(first.length) // idempotent states
    expect(getDb().requests.filter((r) => r.id === 'r1')).toHaveLength(1)
  })
})

describe('mock login and files', () => {
  it('blocks after repeated wrong passwords', async () => {
    as(null)
    let last = 0
    for (let i = 0; i < 6; i++) last = (await call('POST', '/auth/pa/login', { username: 'pa', password: 'wrong' })).status
    expect(last).toBe(429)
  })
  it('the sample PDF escapes parentheses in names', () => {
    const text = new TextDecoder().decode(samplePdf(['Name (Test) \\ Person']))
    expect(text).toContain('(Name \\(Test\\) \\\\ Person)')
    expect(text.startsWith('%PDF-1.4')).toBe(true)
  })
})

describe('mock storage', () => {
  it('never writes a full Aadhaar number to browser storage', async () => {
    as('pa')
    await call('POST', '/requests', { ...base, category: 'friends_family', newPerson: { name: 'Store Check', aadhaar: '900000000055' } })
    const stored = sessionStorage.getItem('lor-mock-db') ?? ''
    expect(stored.length).toBeGreaterThan(0)
    expect(stored).not.toMatch(/\d{12}/)
  })
})
