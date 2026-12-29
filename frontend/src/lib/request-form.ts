import type { Category, RequestInput } from '@/api/types'
import { todayIso } from './format'

export type FormValues = {
  category: Category
  personId: string
  name: string
  aadhaar: string
  relation: string
  cellNumber: string
  darshanDate: string
  accommodationFrom: string
  accommodationTo: string
  protocolDate: string
  darshanType: 'vip_break' | 'archana' | ''
  companions: string
  referredBy: string
}

export type FormErrors = Partial<Record<keyof FormValues, string>>

export const EMPTY: FormValues = {
  category: 'party', personId: '', name: '', aadhaar: '', relation: '', cellNumber: '', darshanDate: '',
  accommodationFrom: '', accommodationTo: '', protocolDate: '', darshanType: '', companions: '0', referredBy: '',
}

/**
 * Checks what can be checked without the server. The companion limit lives in Settings, which the PA cannot read,
 * so the server's own message for that is shown instead (see ticket 11 notes).
 */
export function validate(v: FormValues, today = todayIso()): FormErrors {
  const e: FormErrors = {}
  const usingExisting = !!v.personId
  if (!usingExisting) {
    if (!v.name.trim()) e.name = 'Enter the name'
    if (!/^\d{12}$/.test(v.aadhaar.replace(/[\s-]/g, ''))) e.aadhaar = 'Aadhaar must be 12 digits'
  }
  if (!/^[6-9]\d{9}$/.test(v.cellNumber.replace(/\s/g, ''))) e.cellNumber = 'Enter a 10-digit mobile number'
  if (!v.darshanDate) e.darshanDate = 'Choose the darshan date'
  else if (v.darshanDate < today) e.darshanDate = 'The darshan date cannot be in the past'
  if (v.accommodationFrom && v.accommodationTo && v.accommodationTo < v.accommodationFrom)
    e.accommodationTo = 'The end date is before the start date'
  if ((v.accommodationFrom && !v.accommodationTo) || (!v.accommodationFrom && v.accommodationTo))
    e.accommodationTo = 'Enter both accommodation dates, or neither'
  if (!v.darshanType) e.darshanType = 'Choose VIP break darshanam or archana'
  if (!/^\d+$/.test(v.companions)) e.companions = 'Enter a number, zero or more'
  return e
}

export function toInput(v: FormValues): RequestInput {
  const input: RequestInput = {
    category: v.category,
    cellNumber: v.cellNumber.replace(/\s/g, ''),
    darshanDate: v.darshanDate,
    darshanType: v.darshanType as 'vip_break' | 'archana',
    companions: Number(v.companions),
  }
  if (v.personId) input.personId = v.personId
  else input.newPerson = { name: v.name.trim(), aadhaar: v.aadhaar.replace(/[\s-]/g, ''), ...(v.relation.trim() && { relation: v.relation.trim() }) }
  if (v.accommodationFrom) input.accommodationFrom = v.accommodationFrom
  if (v.accommodationTo) input.accommodationTo = v.accommodationTo
  if (v.protocolDate) input.protocolDate = v.protocolDate
  if (v.referredBy.trim()) input.referredBy = v.referredBy.trim()
  return input
}
