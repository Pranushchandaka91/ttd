import { CATEGORY_LABEL, type Settings } from '@/api/types'
import { formatDate } from '@/lib/format'

export type Change = { label: string; from: string; to: string }

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** What a save changed, as "was" and "now" pairs, so the politician sees exactly what moved. */
export function describeChanges(before: Settings, after: Settings): Change[] {
  const rows: Change[] = []
  const add = (label: string, from: string, to: string) => { if (from !== to) rows.push({ label, from, to }) }
  for (const c of ['party', 'friends_family', 'darshan_300'] as const) {
    add(`${CATEGORY_LABEL[c]} quota per week`, String(before.quotas[c]), String(after.quotas[c]))
  }
  add('Companions per letter', String(before.companionLimit), String(after.companionLimit))
  add('Week resets on', cap(before.resetDay), cap(after.resetDay))
  add('Term starts', formatDate(before.termStart), formatDate(after.termStart))
  add('Term ends', formatDate(before.termEnd), formatDate(after.termEnd))
  return rows
}
