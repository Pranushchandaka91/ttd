import type { components } from './schema'

// Types come from the contract (contract/openapi.yaml). Do not hand-write shapes here.
type S = components['schemas']

export type Role = S['Role']
export type Session = S['Session']
export type Category = S['Category']
export type RequestStatus = S['RequestStatus']
export type Person = S['Person']
export type PersonInput = S['PersonInput']
export type PersonUpdate = S['PersonUpdate']
export type PersonPage = S['PersonPage']
export type RequestInput = S['RequestInput']
export type EligibilityResult = S['EligibilityResult']
export type ReasonCode = S['ReasonCode']
export type Flag = S['Flag']
export type QuotaInfo = S['QuotaInfo']
export type LorRequest = S['LorRequest']
export type RequestPage = S['RequestPage']
export type Queue = S['Queue']
export type QueueGroup = S['QueueGroup']
export type Letter = S['Letter']
export type LetterPage = S['LetterPage']
export type AuditEntry = S['AuditEntry']
export type AuditPage = S['AuditPage']
export type Settings = S['Settings']
export type SettingsInput = S['SettingsInput']
export type ErrorCode = NonNullable<S['ErrorEnvelope']['error']['code']>
export type ListName = 'party' | 'friends-family'

export const CATEGORIES: Category[] = ['party', 'friends_family', 'darshan_300']

export const CATEGORY_LABEL: Record<Category, string> = {
  party: 'Party',
  friends_family: 'Friends & Family',
  darshan_300: '₹300 darshan',
}

export const STATUS_LABEL: Record<RequestStatus, string> = {
  pending: 'Pending',
  approved: 'Approved',
  issued: 'Issued',
  cancelled: 'Cancelled',
  rejected: 'Rejected',
  carried_over: 'Carried over',
}
