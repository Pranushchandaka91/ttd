// MOCKED rule logic. The real rules live on the server (Pranush, P4 to P6). This only needs to
// behave like the contract so screens can be built and demonstrated.
import type { Category, EligibilityResult, LorRequest, QuotaInfo, RequestInput } from '@/api/types'
import { addDays, getDb, iso, maskAadhaar, type MockPerson } from './db'

export function quotaFor(category: Category): QuotaInfo {
  const db = getDb()
  const limit = db.settings.quotas[category]
  const used = db.letters.filter(
    (l) => l.category === category && l.status !== 'cancelled' && l.approvedAt && l.approvedAt.slice(0, 10) >= db.weekStart,
  ).length
  return { category, limit, used, left: Math.max(0, limit - used) }
}

const fmt = (d: string) =>
  new Date(`${d}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })

export function findPerson(id?: string | null): MockPerson | undefined {
  return id ? getDb().people.find((p) => p.id === id) : undefined
}

export function displayAadhaar(input: RequestInput, person?: MockPerson) {
  if (person) return person.aadhaarMasked
  return input.newPerson ? maskAadhaar(input.newPerson.aadhaar) : 'XXXX-XXXX-0000'
}

export function isDuplicateThisWeek(input: RequestInput): boolean {
  const db = getDb()
  const weekEnd = iso(addDays(new Date(`${db.weekStart}T00:00:00Z`), 7))
  return db.requests.some(
    (r) =>
      !!input.personId && r.personId === input.personId &&
      ['pending', 'carried_over', 'approved', 'issued'].includes(r.status) &&
      r.enteredAt.slice(0, 10) >= db.weekStart && r.enteredAt.slice(0, 10) < weekEnd,
  )
}

export function checkEligibility(input: RequestInput): EligibilityResult {
  const quota = quotaFor(input.category)
  const person = findPerson(input.personId)
  const result = (
    flag: EligibilityResult['flag'], reasonCode: EligibilityResult['reasonCode'], reason: string,
    extra: Partial<EligibilityResult> = {},
  ): EligibilityResult => ({ flag, reasonCode, reason, quota, ...extra })

  if (isDuplicateThisWeek(input)) {
    return result('not_eligible', 'DUPLICATE_THIS_WEEK', 'Already requested this week')
  }
  if (input.category === 'darshan_300') {
    return result('eligible', 'OK', 'No list check for ₹300 darshan')
  }
  if (input.category === 'party') {
    if (!person) return result('not_eligible', 'NOT_ON_PARTY_LIST', 'Not on party list')
    if (person.status === 'pending') return result('not_eligible', 'SUGGESTION_PENDING', 'Suggested for the party list, not yet confirmed')
  }
  if (person?.usedThisTerm) {
    return result('not_eligible', 'ALREADY_RECEIVED_THIS_TERM',
      `Already received a letter on ${fmt(person.lastLetterDate ?? '')}`, { previousLetterDate: person.lastLetterDate })
  }
  if (input.category === 'friends_family' && !person) {
    return result('eligible', 'NEW_FRIENDS_FAMILY', 'New Friends & Family', { newFriendsFamily: true })
  }
  return result('eligible', 'OK', input.category === 'party' ? 'On the party list' : 'On the Friends & Family list')
}

/** Simulated week end (mock only): unapproved eligible requests whose quota ran out carry over. */
export function endWeek() {
  const db = getDb()
  const today = iso(new Date())
  const carried: string[] = []
  for (const r of db.requests) {
    if (!['pending', 'carried_over'].includes(r.status) || r.flag !== 'eligible') continue
    if (quotaFor(r.category).left > 0) continue
    r.status = 'carried_over'
    r.carriedOver = true
    r.needsNewDate = r.darshanDate < today
    carried.push(r.id)
  }
  db.weekStart = iso(addDays(new Date(`${db.weekStart}T00:00:00Z`), 7))
  return carried
}

export function queueFor(category: Category): LorRequest[] {
  return getDb().requests
    .filter((r) => r.category === category && ['pending', 'carried_over'].includes(r.status))
    .sort((a, b) => Number(b.carriedOver) - Number(a.carriedOver) || a.enteredAt.localeCompare(b.enteredAt))
}
