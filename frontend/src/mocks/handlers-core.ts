// MOCKED handlers: auth, people, lists, settings, audit.
import { http } from 'msw'
import type { ListName, PersonInput, SettingsInput } from '@/api/types'
import { getDb, iso, log, maskAadhaar, nextId, resetDb, type MockPerson } from './db'
import { commit, fail, invalid, need, notFound, ok, paged } from './http'
import { endWeek } from './logic'

// Wildcard origin: the client may call VITE_API_BASE_URL, and the mock must still catch it.
const API = '*/api'
const PA_PASSWORD = 'demo-password'
const PA_CODE = '123456'
let failedLogins = 0

const session = (role: 'pa' | 'politician') => ({
  userId: role === 'pa' ? 'u-pa' : 'u-pol',
  role,
  displayName: role === 'pa' ? 'PA (demo)' : 'Politician (demo)',
})

function validatePerson(input: Partial<PersonInput>, partial = false): string | null {
  if (!partial || input.name !== undefined) if (!input.name || input.name.trim().length < 2) return 'Enter the full name.'
  if (!partial || input.phone !== undefined) if (!/^\d{10}$/.test(input.phone ?? '')) return 'Phone number must be 10 digits.'
  if (!partial || input.aadhaar !== undefined) if (!/^\d{12}$/.test(input.aadhaar ?? '')) return 'Aadhaar number must be 12 digits.'
  return null
}

function toPerson(list: ListName, input: PersonInput, status: MockPerson['status']): MockPerson {
  return {
    id: nextId(list === 'party' ? 'p' : 'f'), list, name: input.name.trim(), phone: input.phone,
    partyRole: input.partyRole, place: input.place, relation: input.relation,
    aadhaarFull: input.aadhaar, aadhaarMasked: maskAadhaar(input.aadhaar) as MockPerson['aadhaarMasked'],
    status, usedThisTerm: false, lastLetterDate: null,
  }
}

/** Never send the full number back. */
const publicPerson = ({ aadhaarFull: _drop, ...rest }: MockPerson) => rest

export const coreHandlers = [
  // ---- auth ----
  http.post(`${API}/auth/pa/login`, async ({ request }) => {
    if (failedLogins >= 5) return fail('TOO_MANY_ATTEMPTS', 'Too many attempts. Try again later.', 429)
    const b = (await request.json()) as { username?: string; password?: string }
    if (!b.username || b.password !== PA_PASSWORD) {
      failedLogins++
      return fail('UNAUTHENTICATED', 'Sign-in failed.', 401)
    }
    return ok({ challengeId: 'mock-challenge' })
  }),
  http.post(`${API}/auth/pa/verify`, async ({ request }) => {
    if (failedLogins >= 5) return fail('TOO_MANY_ATTEMPTS', 'Too many attempts. Try again later.', 429)
    const b = (await request.json()) as { challengeId?: string; code?: string }
    if (b.challengeId !== 'mock-challenge' || b.code !== PA_CODE) {
      failedLogins++
      return fail('UNAUTHENTICATED', 'Sign-in failed.', 401)
    }
    failedLogins = 0
    return commit(() => {
      getDb().session.role = 'pa'
      log('pa', 'auth.login', 'PA signed in')
      return ok(session('pa'))
    })
  }),
  http.post(`${API}/auth/politician/passkey/options`, () => ok({ challenge: 'mock-challenge', rpId: 'localhost' })),
  http.post(`${API}/auth/politician/passkey/verify`, () =>
    commit(() => {
      getDb().session.role = 'politician'
      log('politician', 'auth.login', 'Politician signed in with passkey')
      return ok(session('politician'))
    })),
  http.get(`${API}/auth/me`, () => {
    const role = need(['pa', 'politician'])
    return role instanceof Response ? role : ok(session(role))
  }),
  http.post(`${API}/auth/logout`, () => {
    const role = need(['pa', 'politician'])
    if (role instanceof Response) return role
    return commit(() => {
      getDb().session.role = null
      return ok()
    })
  }),

  // ---- people ----
  http.post(`${API}/people/search`, async ({ request }) => {
    const role = need(['pa', 'politician'])
    if (role instanceof Response) return role
    const { kind, query } = (await request.json()) as { kind: string; query: string }
    const q = (query ?? '').trim().toLowerCase()
    if (q.length < 2) return invalid('Type at least 2 characters.')
    if (kind === 'aadhaar' && !/^\d{12}$/.test(q)) return invalid('Aadhaar number must be 12 digits.')
    const found = getDb().people.filter((p) => {
      if (p.status !== 'confirmed') return false
      if (kind === 'aadhaar') return p.aadhaarFull === q
      if (kind === 'phone') return p.phone.includes(q)
      return p.name.toLowerCase().includes(q)
    })
    commit(() => log(role, 'people.search', `Searched by ${kind}`))
    return ok(found.map(publicPerson))
  }),

  // ---- lists ----
  http.get(`${API}/lists/party/suggestions`, () => {
    const role = need(['pa', 'politician'])
    if (role instanceof Response) return role
    return ok(getDb().people.filter((p) => p.list === 'party' && p.status === 'pending').map(publicPerson))
  }),
  http.post(`${API}/lists/party/suggestions`, async ({ request }) => {
    const role = need(['pa'])
    if (role instanceof Response) return role
    const input = (await request.json()) as PersonInput
    const bad = validatePerson(input)
    if (bad) return invalid(bad)
    return commit(() => {
      const p = toPerson('party', input, 'pending')
      getDb().people.push(p)
      log('pa', 'list.suggested', `PA suggested ${p.name} for the Party list`, p.id)
      return ok(publicPerson(p), 201)
    })
  }),
  http.post(`${API}/lists/party/suggestions/:id/confirm`, ({ params }) => {
    const role = need(['politician'])
    if (role instanceof Response) return role
    const p = getDb().people.find((x) => x.id === params.id && x.status === 'pending')
    if (!p) return notFound('Suggestion')
    return commit(() => {
      p.status = 'confirmed'
      log('politician', 'list.confirmed', `Confirmed ${p.name} on the Party list`, p.id)
      return ok(publicPerson(p))
    })
  }),
  http.post(`${API}/lists/party/suggestions/:id/reject`, ({ params }) => {
    const role = need(['politician'])
    if (role instanceof Response) return role
    const db = getDb()
    const i = db.people.findIndex((x) => x.id === params.id && x.status === 'pending')
    if (i < 0) return notFound('Suggestion')
    return commit(() => {
      const [p] = db.people.splice(i, 1)
      log('politician', 'list.rejected', `Rejected the suggestion for ${p.name}`, p.id)
      return ok()
    })
  }),
  http.get(`${API}/lists/:list`, ({ params, request }) => {
    const role = need(['pa', 'politician'])
    if (role instanceof Response) return role
    const q = (new URL(request.url).searchParams.get('q') ?? '').toLowerCase()
    const items = getDb().people
      .filter((p) => p.list === params.list && p.status === 'confirmed')
      .filter((p) => !q || p.name.toLowerCase().includes(q) || p.phone.includes(q))
      .map(publicPerson)
    return ok(paged(items, request.url))
  }),
  http.post(`${API}/lists/:list/people`, async ({ params, request }) => {
    const role = need(['politician'])
    if (role instanceof Response) return role
    const input = (await request.json()) as PersonInput
    const bad = validatePerson(input)
    if (bad) return invalid(bad)
    return commit(() => {
      const p = toPerson(params.list as ListName, input, 'confirmed')
      getDb().people.push(p)
      log('politician', 'list.added', `Added ${p.name} to the ${p.list} list`, p.id)
      return ok(publicPerson(p), 201)
    })
  }),
  http.patch(`${API}/lists/:list/people/:id`, async ({ params, request }) => {
    const role = need(['politician'])
    if (role instanceof Response) return role
    const p = getDb().people.find((x) => x.id === params.id && x.list === params.list)
    if (!p) return notFound('Person')
    const input = (await request.json()) as Partial<PersonInput>
    // The contract's PersonUpdate needs at least one field.
    if (Object.keys(input).length === 0) return invalid('Send at least one field to change.')
    const bad = validatePerson(input, true)
    if (bad) return invalid(bad)
    return commit(() => {
      if (input.name) p.name = input.name.trim()
      if (input.phone) p.phone = input.phone
      if (input.partyRole) p.partyRole = input.partyRole
      if (input.place !== undefined) p.place = input.place
      if (input.relation !== undefined) p.relation = input.relation
      if (input.aadhaar) {
        p.aadhaarFull = input.aadhaar
        p.aadhaarMasked = maskAadhaar(input.aadhaar) as MockPerson['aadhaarMasked']
      }
      log('politician', 'list.edited', `Edited ${p.name}`, p.id)
      return ok(publicPerson(p))
    })
  }),
  http.delete(`${API}/lists/:list/people/:id`, ({ params }) => {
    const role = need(['politician'])
    if (role instanceof Response) return role
    const db = getDb()
    const i = db.people.findIndex((x) => x.id === params.id && x.list === params.list)
    if (i < 0) return notFound('Person')
    return commit(() => {
      const [p] = db.people.splice(i, 1)
      log('politician', 'list.removed', `Removed ${p.name} from the ${p.list} list`, p.id)
      return ok()
    })
  }),

  // ---- audit ----
  http.get(`${API}/audit-log`, ({ request }) => {
    const role = need(['politician'])
    if (role instanceof Response) return role
    const sp = new URL(request.url).searchParams
    const [user, action, from, to] = ['user', 'action', 'from', 'to'].map((k) => sp.get(k))
    const items = getDb().audit.filter(
      (a) =>
        (!user || a.actor === user) && (!action || a.action.startsWith(action)) &&
        (!from || a.at.slice(0, 10) >= from) && (!to || a.at.slice(0, 10) <= to),
    )
    return ok(paged(items, request.url))
  }),

  // ---- settings ----
  http.get(`${API}/settings`, () => {
    const role = need(['politician'])
    return role instanceof Response ? role : ok(getDb().settings)
  }),
  http.put(`${API}/settings`, async ({ request }) => {
    const role = need(['politician'])
    if (role instanceof Response) return role
    const input = (await request.json()) as SettingsInput
    const s = getDb().settings
    const nums = [...Object.values(input.quotas ?? {}), input.companionLimit].filter((n) => n !== undefined)
    if (nums.some((n) => !Number.isInteger(n) || (n as number) < 0)) return invalid('Quotas and limits must be whole numbers, zero or more.')
    const start = input.termStart ?? s.termStart
    const end = input.termEnd ?? s.termEnd
    if (end <= start) return invalid('The term must end after it starts.')
    return commit(() => {
      const changes: string[] = []
      for (const [k, v] of Object.entries(input.quotas ?? {})) {
        const key = k as keyof typeof s.quotas
        if (s.quotas[key] !== v) { changes.push(`${k} quota ${s.quotas[key]} to ${v}`); s.quotas[key] = v as number }
      }
      if (input.companionLimit !== undefined && input.companionLimit !== s.companionLimit) {
        changes.push(`companion limit ${s.companionLimit} to ${input.companionLimit}`); s.companionLimit = input.companionLimit
      }
      if (input.resetDay && input.resetDay !== s.resetDay) { changes.push(`reset day ${s.resetDay} to ${input.resetDay}`); s.resetDay = input.resetDay }
      if (start !== s.termStart || end !== s.termEnd) { changes.push(`term ${s.termStart}..${s.termEnd} to ${start}..${end}`); s.termStart = start; s.termEnd = end }
      if (changes.length) log('politician', 'settings.changed', `Settings changed: ${changes.join('; ')}`)
      return ok(s)
    })
  }),
  http.post(`${API}/settings/new-term`, async ({ request }) => {
    const role = need(['politician'])
    if (role instanceof Response) return role
    const { termStart, termEnd } = (await request.json()) as { termStart: string; termEnd: string }
    if (!termStart || !termEnd || termEnd <= termStart) return invalid('The term must end after it starts.')
    return commit(() => {
      const db = getDb()
      db.people.forEach((p) => { p.usedThisTerm = false; p.lastLetterDate = null })
      db.settings.termStart = termStart
      db.settings.termEnd = termEnd
      log('politician', 'term.started', `New term started ${termStart} to ${termEnd}; once-per-term record cleared, history kept`)
      return ok(db.settings)
    })
  }),
  ...(['letterhead', 'signature'] as const).map((kind) =>
    http.put(`${API}/settings/${kind}`, async ({ request }) => {
      const role = need(['politician'])
      if (role instanceof Response) return role
      const file = (await request.formData()).get('file')
      if (!(file instanceof Blob) || !file.type.startsWith('image/')) return invalid('Choose an image file.')
      return commit(() => {
        // The file itself is thrown away; the mock only remembers that one was uploaded.
        getDb().settings[kind === 'letterhead' ? 'hasLetterhead' : 'hasSignature'] = true
        log('politician', 'settings.changed', `Uploaded the ${kind} image`)
        return ok()
      })
    })),

  // ---- mock-only controls (never present in a production build) ----
  http.post(`${API}/__mock/week-end`, () => commit(() => ok({ carried: endWeek(), weekStart: getDb().weekStart }))),
  http.post(`${API}/__mock/reset`, () => { resetDb(); return ok({ today: iso(new Date()) }) }),
]
