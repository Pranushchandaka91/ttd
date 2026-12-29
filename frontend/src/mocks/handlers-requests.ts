// MOCKED handlers: requests, approval, letters, priority list, history.
import { http } from 'msw'
import type { Letter, LorRequest, RequestInput } from '@/api/types'
import { CATEGORIES } from '@/api/types'
import { getDb, iso, log, maskAadhaar, nextId, type MockPerson } from './db'
import { commit, fail, invalid, need, notFound, ok, paged, samplePdf } from './http'
import { checkEligibility, displayAadhaar, findPerson, isDuplicateThisWeek, quotaFor, queueFor } from './logic'

// Wildcard origin: the client may call VITE_API_BASE_URL, and the mock must still catch it.
const API = '*/api'
const today = () => iso(new Date())
const approvals = new Map<string, unknown>() // idempotency key -> first response body

function validateRequest(i: RequestInput): string | null {
  const limit = getDb().settings.companionLimit
  if (!CATEGORIES.includes(i.category)) return 'Choose a category.'
  if (!i.personId && !i.newPerson) return 'Choose a person from the list, or enter a new person.'
  if (i.personId && !findPerson(i.personId)) return 'That person is not on the list.'
  if (i.newPerson) {
    if ((i.newPerson.name ?? '').trim().length < 2) return 'Enter the full name.'
    if (!/^\d{12}$/.test(i.newPerson.aadhaar ?? '')) return 'Aadhaar number must be 12 digits.'
  }
  if (!/^\d{10}$/.test(i.cellNumber ?? '')) return 'Cell number must be 10 digits.'
  if (!i.darshanDate || i.darshanDate < today()) return 'The darshan date cannot be in the past.'
  if (i.accommodationFrom && i.accommodationTo && i.accommodationTo < i.accommodationFrom) return 'Accommodation end date is before the start date.'
  if (!['vip_break', 'archana'].includes(i.darshanType)) return 'Choose VIP break darshanam or archana.'
  if (!Number.isInteger(i.companions) || i.companions < 0) return 'Companions must be a number, zero or more.'
  if (i.companions > limit) return `At most ${limit} companions are allowed per letter.`
  return null
}

function approveRequest(r: LorRequest, reason: string | null) {
  const db = getDb()
  const serial = String(++db.letterSerial).padStart(4, '0')
  const dt = new Date().toLocaleDateString('en-GB').replaceAll('/', '.')
  let person: MockPerson | undefined = findPerson(r.personId)
  if (!person && r.category === 'friends_family' && r.newFriendsFamily) {
    // First approval as Friends & Family adds the person to that list.
    const full = db.typedAadhaar[r.id] ?? '000000000000'
    person = {
      id: nextId('f'), list: 'friends-family', name: r.personName, phone: r.cellNumber ?? '', relation: 'New',
      aadhaarFull: full, aadhaarMasked: maskAadhaar(full) as MockPerson['aadhaarMasked'],
      status: 'confirmed', usedThisTerm: false, lastLetterDate: null,
    }
    db.people.push(person)
    r.personId = person.id
  }
  if (person && r.category !== 'darshan_300') {
    person.usedThisTerm = true
    person.lastLetterDate = today()
  }
  const letter: Letter = {
    id: nextId('l'), number: `Lr.No. MOCK-${serial}/Dt.${dt}`, requestId: r.id, personId: r.personId ?? null,
    personName: r.personName, aadhaarMasked: r.aadhaarMasked, category: r.category, darshanDate: r.darshanDate,
    approvedAt: new Date().toISOString(), approvedBy: 'politician', status: 'approved', printCount: 0,
    lastPrintedAt: null, lastPrintedBy: null, cancelledAt: null, cancelReason: null,
    term: `${db.settings.termStart.slice(0, 4)}-${db.settings.termEnd.slice(0, 4)}`,
  }
  db.letters.unshift(letter)
  r.status = 'approved'
  r.decidedBy = 'politician'
  r.decidedAt = new Date().toISOString()
  r.decisionReason = reason
  r.letterId = letter.id
  r.letterNumber = letter.number
  r.carriedOver = false
  log('politician', reason ? 'request.approved_anyway' : 'request.approved',
    `Approved ${r.personName}${reason ? ` anyway: ${reason}` : ''}, ${letter.number}`, r.id)
  return { request: r, letter }
}

function decisionGuard(r: LorRequest | undefined, { anyway }: { anyway: boolean }): Response | null {
  if (!r) return notFound('Request')
  if (!['pending', 'carried_over'].includes(r.status)) return fail('ALREADY_DECIDED', 'This request has already been decided.', 409)
  if (r.needsNewDate) return invalid('Waiting for the PA to confirm a new darshan date.')
  if (anyway && r.flag !== 'not_eligible') return invalid('Approve anyway is only for requests flagged Not eligible.')
  if (!anyway && r.flag === 'not_eligible') return invalid('This request is Not eligible. Use Approve anyway and give a reason.')
  if (quotaFor(r.category).left <= 0) {
    return fail('QUOTA_EXHAUSTED', 'The quota for this category is already used this week.', 409)
  }
  return null
}

async function decide(request: Request, id: string, anyway: boolean) {
  const role = need(['politician'])
  if (role instanceof Response) return role
  const body = (await request.json().catch(() => ({}))) as { reason?: string; idempotencyKey?: string }
  if (anyway && (body.reason ?? '').trim().length < 3) return invalid('A reason is required to approve anyway.')
  if (body.idempotencyKey && approvals.has(body.idempotencyKey)) return ok(approvals.get(body.idempotencyKey))
  const r = getDb().requests.find((x) => x.id === id)
  const blocked = decisionGuard(r, { anyway })
  if (blocked) return blocked
  return commit(() => {
    const result = approveRequest(r!, anyway ? body.reason!.trim() : null)
    if (body.idempotencyKey) approvals.set(body.idempotencyKey, result)
    return ok(result)
  })
}

export const requestHandlers = [
  http.post(`${API}/requests/check`, async ({ request }) => {
    const role = need(['pa', 'politician'])
    if (role instanceof Response) return role
    const input = (await request.json()) as RequestInput
    const bad = validateRequest(input)
    return bad ? invalid(bad) : ok(checkEligibility(input))
  }),
  http.post(`${API}/requests`, async ({ request }) => {
    const role = need(['pa', 'politician'])
    if (role instanceof Response) return role
    const input = (await request.json()) as RequestInput
    const bad = validateRequest(input)
    if (bad) return invalid(bad)
    if (isDuplicateThisWeek(input)) return fail('DUPLICATE_THIS_WEEK', 'This person already has a request this week.', 409)
    return commit(() => {
      const db = getDb()
      const person = findPerson(input.personId)
      const result = checkEligibility(input) // the client can never set the flag
      const r: LorRequest = {
        id: nextId('r'), category: input.category, personId: person?.id ?? null,
        personName: person?.name ?? input.newPerson!.name.trim(), aadhaarMasked: displayAadhaar(input, person) as LorRequest['aadhaarMasked'],
        cellNumber: input.cellNumber, flag: result.flag, reasonCode: result.reasonCode, reason: result.reason,
        newFriendsFamily: !!result.newFriendsFamily, status: 'pending', darshanDate: input.darshanDate,
        accommodationFrom: input.accommodationFrom ?? null, accommodationTo: input.accommodationTo ?? null,
        protocolDate: input.protocolDate ?? null, darshanType: input.darshanType, companions: input.companions,
        referredBy: input.referredBy ?? '', enteredBy: 'pa', enteredAt: new Date().toISOString(),
        decidedBy: null, decidedAt: null, decisionReason: null, carriedOver: false, needsNewDate: false,
        letterId: null, letterNumber: null,
      }
      if (input.newPerson) db.typedAadhaar[r.id] = input.newPerson.aadhaar
      db.requests.push(r)
      log('pa', 'request.entered', `PA entered a request for ${r.personName} (${r.flag})`, r.id)
      return ok(r, 201)
    })
  }),
  http.get(`${API}/requests/queue`, () => {
    const role = need(['pa', 'politician'])
    if (role instanceof Response) return role
    const db = getDb()
    return ok({
      weekStart: db.weekStart,
      groups: CATEGORIES.map((category) => ({ category, quota: quotaFor(category), requests: queueFor(category) })),
    })
  }),
  http.get(`${API}/requests/:id`, ({ params }) => {
    const role = need(['pa', 'politician'])
    if (role instanceof Response) return role
    const r = getDb().requests.find((x) => x.id === params.id)
    return r ? ok(r) : notFound('Request')
  }),
  http.patch(`${API}/requests/:id/dates`, async ({ params, request }) => {
    const role = need(['pa', 'politician'])
    if (role instanceof Response) return role
    const r = getDb().requests.find((x) => x.id === params.id)
    if (!r) return notFound('Request')
    const b = (await request.json()) as { darshanDate: string; accommodationFrom?: string | null; accommodationTo?: string | null }
    if (!r.needsNewDate) return invalid('Only a carried-over request that needs a new date can be changed.')
    if (!b.darshanDate || b.darshanDate < today()) return invalid('The darshan date cannot be in the past.')
    return commit(() => {
      r.darshanDate = b.darshanDate
      r.accommodationFrom = b.accommodationFrom ?? null
      r.accommodationTo = b.accommodationTo ?? null
      r.needsNewDate = false
      log('pa', 'request.dates_confirmed', `PA confirmed a new darshan date for ${r.personName}: ${b.darshanDate}`, r.id)
      return ok(r)
    })
  }),
  http.post(`${API}/requests/:id/approve`, ({ params, request }) => decide(request, String(params.id), false)),
  http.post(`${API}/requests/:id/approve-anyway`, ({ params, request }) => decide(request, String(params.id), true)),
  http.post(`${API}/requests/:id/reject`, async ({ params, request }) => {
    const role = need(['politician'])
    if (role instanceof Response) return role
    const r = getDb().requests.find((x) => x.id === params.id)
    if (!r) return notFound('Request')
    if (!['pending', 'carried_over'].includes(r.status)) return fail('ALREADY_DECIDED', 'This request has already been decided.', 409)
    const b = (await request.json().catch(() => ({}))) as { reason?: string }
    return commit(() => {
      r.status = 'rejected'
      r.decidedBy = 'politician'
      r.decidedAt = new Date().toISOString()
      r.decisionReason = b.reason?.trim() || null
      r.carriedOver = false
      log('politician', 'request.rejected', `Rejected ${r.personName}${b.reason ? `: ${b.reason}` : ''}`, r.id)
      return ok(r)
    })
  }),

  // ---- letters ----
  http.get(`${API}/letters`, ({ request }) => {
    const role = need(['pa', 'politician'])
    return role instanceof Response ? role : ok(paged(getDb().letters, request.url))
  }),
  http.get(`${API}/letters/:id/pdf`, ({ params }) => {
    const role = need(['pa', 'politician'])
    if (role instanceof Response) return role
    const l = getDb().letters.find((x) => x.id === params.id)
    if (!l) return notFound('Letter')
    if (l.status === 'cancelled') return fail('LETTER_CANCELLED', 'This letter has been cancelled.', 409)
    const body = samplePdf([
      'SAMPLE LETTER (MOCK, fake data, not a real letter)', l.number, '',
      `Pilgrim: ${l.personName}`, `Aadhaar: ${l.aadhaarMasked}`, `Darshan date: ${l.darshanDate}`,
    ])
    return new Response(body as BodyInit, { headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': 'inline' } })
  }),
  http.post(`${API}/letters/:id/prints`, ({ params }) => {
    const role = need(['pa', 'politician'])
    if (role instanceof Response) return role
    const l = getDb().letters.find((x) => x.id === params.id)
    if (!l) return notFound('Letter')
    if (l.status === 'cancelled') return fail('LETTER_CANCELLED', 'This letter has been cancelled.', 409)
    return commit(() => {
      l.printCount += 1
      l.status = 'issued'
      l.lastPrintedAt = new Date().toISOString()
      l.lastPrintedBy = role
      const r = getDb().requests.find((x) => x.id === l.requestId)
      if (r) r.status = 'issued'
      log(role, 'letter.printed', `${l.printCount > 1 ? 'Reprinted' : 'Printed'} ${l.number}`, l.id)
      return ok(l)
    })
  }),
  http.post(`${API}/letters/:id/cancel`, async ({ params, request }) => {
    const role = need(['politician'])
    if (role instanceof Response) return role
    const l = getDb().letters.find((x) => x.id === params.id)
    if (!l) return notFound('Letter')
    const { reason } = (await request.json()) as { reason?: string }
    if ((reason ?? '').trim().length < 3) return invalid('A reason is required to cancel a letter.')
    if (l.status === 'cancelled') return fail('ALREADY_DECIDED', 'This letter is already cancelled.', 409)
    return commit(() => {
      l.status = 'cancelled'
      l.cancelledAt = new Date().toISOString()
      l.cancelReason = reason!.trim()
      const r = getDb().requests.find((x) => x.id === l.requestId)
      if (r) r.status = 'cancelled'
      const p = findPerson(l.personId) // slot and once-per-term record are returned (DEFAULT Q6)
      if (p) { p.usedThisTerm = false; p.lastLetterDate = null }
      log('politician', 'letter.cancelled', `Cancelled ${l.number}: ${reason}`, l.id)
      return ok(l)
    })
  }),

  // ---- priority list ----
  http.get(`${API}/priority-list`, () => {
    const role = need(['pa', 'politician'])
    if (role instanceof Response) return role
    return ok(getDb().requests.filter((r) => r.carriedOver && r.status === 'carried_over')
      .sort((a, b) => a.enteredAt.localeCompare(b.enteredAt)))
  }),
  http.delete(`${API}/priority-list/:id`, async ({ params, request }) => {
    const role = need(['politician'])
    if (role instanceof Response) return role
    const r = getDb().requests.find((x) => x.id === params.id && x.carriedOver)
    if (!r) return notFound('Priority entry')
    const { reason } = (await request.json().catch(() => ({}))) as { reason?: string }
    if ((reason ?? '').trim().length < 3) return invalid('A reason is required to remove an entry.')
    return commit(() => {
      // DEFAULT pending client answer X11: removing only drops the priority; the request stays in the normal queue.
      r.carriedOver = false
      r.status = 'pending'
      log('politician', 'priority.removed', `Removed ${r.personName} from the priority list: ${reason}`, r.id)
      return ok()
    })
  }),

  // ---- history ----
  http.get(`${API}/history`, ({ request }) => {
    const role = need(['pa', 'politician'])
    if (role instanceof Response) return role
    const sp = new URL(request.url).searchParams
    const week = sp.get('week')
    const from = week ? iso(new Date(new Date(`${week}T00:00:00Z`).getTime() - ((new Date(`${week}T00:00:00Z`).getUTCDay() + 6) % 7) * 86_400_000)) : null
    const to = from ? iso(new Date(new Date(`${from}T00:00:00Z`).getTime() + 7 * 86_400_000)) : null
    const items = getDb().requests
      .filter((r) =>
        (!sp.get('category') || r.category === sp.get('category')) &&
        (!sp.get('status') || r.status === sp.get('status')) &&
        (!sp.get('personId') || r.personId === sp.get('personId')) &&
        (!from || (r.enteredAt.slice(0, 10) >= from && r.enteredAt.slice(0, 10) < to!)))
      .sort((a, b) => b.enteredAt.localeCompare(a.enteredAt))
    return ok(paged(items, request.url))
  }),
  http.get(`${API}/people/:id/history`, ({ params }) => {
    const role = need(['pa', 'politician'])
    if (role instanceof Response) return role
    if (!findPerson(String(params.id))) return notFound('Person')
    return ok(getDb().letters.filter((l) => l.personId === params.id))
  }),
]
