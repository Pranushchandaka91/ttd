// MOCKED. In-memory fake data for the prototype and tests. Never active in a production build.
// Every name and number here is invented. Aadhaar numbers are obviously fake.
import type { AuditEntry, Letter, LorRequest, Person, Role, Settings } from '@/api/types'

export type MockPerson = Person & { aadhaarFull: string }

export type MockDb = {
  session: { role: Role | null }
  weekStart: string
  settings: Settings
  people: MockPerson[]
  requests: LorRequest[]
  letters: Letter[]
  audit: AuditEntry[]
  seq: number
  letterSerial: number
  /** requestId -> full Aadhaar typed for someone not on a list. Mock only, never returned. */
  typedAadhaar: Record<string, string>
}

const KEY = 'lor-mock-db'

export const iso = (d: Date) => d.toISOString().slice(0, 10)
export const addDays = (d: Date, n: number) => new Date(d.getTime() + n * 86_400_000)
export const maskAadhaar = (full: string) => `XXXX-XXXX-${full.slice(-4)}`

function mondayOf(d: Date) {
  const day = (d.getDay() + 6) % 7
  return addDays(d, -day)
}

function person(
  id: string, list: Person['list'], name: string, aadhaarFull: string, phone: string,
  extra: Partial<MockPerson> = {},
): MockPerson {
  return {
    id, list, name, phone, aadhaarFull, aadhaarMasked: maskAadhaar(aadhaarFull) as Person['aadhaarMasked'],
    status: 'confirmed', usedThisTerm: false, lastLetterDate: null, ...extra,
  }
}

function seed(): MockDb {
  const today = new Date()
  const weekStart = iso(mondayOf(today))
  const t = (n: number) => iso(addDays(today, n))
  // Anchored to the start of the mock week so the seed behaves the same on every weekday.
  const at = (n: number, h = 10) => addDays(new Date(`${weekStart}T${String(h).padStart(2, '0')}:00:00Z`), n).toISOString()

  const people: MockPerson[] = [
    person('p1', 'party', 'Test Person Alpha', '900000000001', '9000000001', { partyRole: 'MPP', place: 'Demo Mandal' }),
    person('p2', 'party', 'Test Person Bravo', '900000000002', '9000000002', { partyRole: 'ZPTC', place: 'Demo Mandal' }),
    person('p3', 'party', 'Test Person Charlie', '900000000003', '9000000003', { partyRole: 'MPTC', place: 'Sample Village' }),
    person('p4', 'party', 'Test Person Delta', '900000000004', '9000000004', { partyRole: 'Sarpanch', place: 'Sample Village' }),
    person('p5', 'party', 'Test Person Echo', '900000000005', '9000000005', {
      partyRole: 'MPP', place: 'Demo Mandal', usedThisTerm: true, lastLetterDate: '2026-03-12',
    }),
    person('p6', 'party', 'Test Person Foxtrot', '900000000006', '9000000006', {
      partyRole: 'ZPTC', place: 'Demo Mandal', status: 'pending',
    }),
    person('f1', 'friends-family', 'Test Family Golf', '900000000011', '9000000011', { relation: 'Cousin' }),
    person('f2', 'friends-family', 'Test Family Hotel', '900000000012', '9000000012', {
      relation: 'Friend', usedThisTerm: true, lastLetterDate: '2026-02-20',
    }),
  ]

  const base = {
    cellNumber: '9000000000', darshanType: 'vip_break' as const, companions: 2, referredBy: 'Minister sir',
    enteredBy: 'pa' as const, decidedBy: null, decidedAt: null, decisionReason: null,
    carriedOver: false, needsNewDate: false, letterId: null, letterNumber: null, newFriendsFamily: false,
  }
  const requests: LorRequest[] = [
    { ...base, id: 'r1', category: 'party', personId: 'p1', personName: 'Test Person Alpha', aadhaarMasked: 'XXXX-XXXX-0001',
      flag: 'eligible', reasonCode: 'OK', reason: 'On the party list', status: 'pending', darshanDate: t(10), enteredAt: at(0, 8) },
    { ...base, id: 'r2', category: 'party', personId: 'p5', personName: 'Test Person Echo', aadhaarMasked: 'XXXX-XXXX-0005',
      flag: 'not_eligible', reasonCode: 'ALREADY_RECEIVED_THIS_TERM', reason: 'Already received a letter on 12 Mar 2026',
      status: 'pending', darshanDate: t(12), enteredAt: at(0, 9) },
    { ...base, id: 'r3', category: 'friends_family', personId: null, personName: 'Test Newcomer India', aadhaarMasked: 'XXXX-XXXX-0021',
      flag: 'eligible', reasonCode: 'NEW_FRIENDS_FAMILY', reason: 'New Friends & Family', newFriendsFamily: true,
      status: 'pending', darshanDate: t(9), enteredAt: at(0, 10) },
    { ...base, id: 'r4', category: 'darshan_300', personId: null, personName: 'Test Walkin Juliet', aadhaarMasked: 'XXXX-XXXX-0031',
      flag: 'eligible', reasonCode: 'OK', reason: 'No list check for ₹300 darshan', status: 'pending', darshanDate: t(8), enteredAt: at(0, 11) },
    { ...base, id: 'r5', category: 'party', personId: 'p3', personName: 'Test Person Charlie', aadhaarMasked: 'XXXX-XXXX-0003',
      flag: 'eligible', reasonCode: 'OK', reason: 'On the party list', status: 'carried_over', carriedOver: true,
      darshanDate: t(6), enteredAt: at(-8), referredBy: 'Ramarao sir' },
    { ...base, id: 'r6', category: 'party', personId: 'p4', personName: 'Test Person Delta', aadhaarMasked: 'XXXX-XXXX-0004',
      flag: 'eligible', reasonCode: 'OK', reason: 'On the party list', status: 'carried_over', carriedOver: true, needsNewDate: true,
      darshanDate: t(-2), enteredAt: at(-7) },
    { ...base, id: 'r7', category: 'friends_family', personId: 'f2', personName: 'Test Family Hotel', aadhaarMasked: 'XXXX-XXXX-0012',
      flag: 'not_eligible', reasonCode: 'ALREADY_RECEIVED_THIS_TERM', reason: 'Already received a letter on 20 Feb 2026',
      status: 'rejected', darshanDate: t(-20), enteredAt: at(-30), decidedBy: 'politician', decidedAt: at(-29), decisionReason: 'Already received a letter' },
  ]

  return {
    session: { role: null },
    weekStart,
    settings: {
      quotas: { party: 4, friends_family: 4, darshan_300: 5 },
      companionLimit: 4, termStart: '2024-06-12', termEnd: '2029-06-11', resetDay: 'monday',
      hasLetterhead: false, hasSignature: false,
    },
    people, requests, letters: [],
    audit: [
      { id: 'a1', at: at(0, 8), actor: 'pa', action: 'auth.login', recordId: null, summary: 'PA signed in' },
      { id: 'a2', at: at(0, 9), actor: 'pa', action: 'request.entered', recordId: 'r2', summary: 'PA entered a request for Test Person Echo' },
    ],
    seq: 100, letterSerial: 0, typedAadhaar: {},
  }
}

let db: MockDb | null = null

export function getDb(): MockDb {
  if (db) return db
  try {
    const raw = sessionStorage.getItem(KEY)
    if (raw) {
      db = JSON.parse(raw) as MockDb
      // Full numbers are never stored in the browser, so put the fake seed numbers back by id.
      // People entered during this session keep only their masked number after a reload.
      const seeded = new Map(seed().people.map((p) => [p.id, p.aadhaarFull]))
      db.people.forEach((p) => { p.aadhaarFull = seeded.get(p.id) ?? '000000000000' })
      db.typedAadhaar = {}
      return db
    }
  } catch { /* fall through to seed */ }
  db = seed()
  return db
}

/** Saves the mock database for page reloads, without any full Aadhaar number (the real app never stores one either). */
export function save() {
  if (!db) return
  const safe = { ...db, typedAadhaar: {}, people: db.people.map(({ aadhaarFull: _drop, ...rest }) => rest) }
  try { sessionStorage.setItem(KEY, JSON.stringify(safe)) } catch { /* not available */ }
}

export function resetDb() {
  db = seed()
  save()
  return db
}

export const nextId = (prefix: string) => `${prefix}${++getDb().seq}`

export function log(actor: Role, action: string, summary: string, recordId: string | null = null) {
  const d = getDb()
  d.audit.unshift({ id: nextId('a'), at: new Date().toISOString(), actor, action, summary, recordId })
}
