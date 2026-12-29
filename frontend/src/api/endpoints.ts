import { ApiError, api, apiBlob } from './client'
import type {
  AuditPage, Category, EligibilityResult, Letter, LetterPage, ListName, LorRequest, Person,
  PersonInput, PersonPage, PersonUpdate, Queue, RequestInput, RequestPage, RequestStatus, Session, Settings,
  SettingsInput,
} from './types'

const json = (body: unknown) => ({ body })

export const auth = {
  paLogin: (username: string, password: string) =>
    api<{ challengeId: string }>('/auth/pa/login', { method: 'POST', ...json({ username, password }) }),
  paVerify: (challengeId: string, code: string) =>
    api<Session>('/auth/pa/verify', { method: 'POST', ...json({ challengeId, code }) }),
  passkeyOptions: () => api<Record<string, unknown>>('/auth/politician/passkey/options', { method: 'POST' }),
  passkeyVerify: (assertion: Record<string, unknown>) =>
    api<Session>('/auth/politician/passkey/verify', { method: 'POST', ...json(assertion) }),
  me: () => api<Session>('/auth/me'),
  logout: () => api<null>('/auth/logout', { method: 'POST' }),
}

export const people = {
  // POST so a typed Aadhaar number never appears in a URL.
  search: (kind: 'aadhaar' | 'phone' | 'name', query: string) =>
    api<Person[]>('/people/search', { method: 'POST', ...json({ kind, query }) }),
}

export const AADHAAR_FILTER_MESSAGE = 'Use Search to look up an Aadhaar number. The list filter takes names and phone numbers.'

export const lists = {
  get: (list: ListName, params: { q?: string; page?: number; pageSize?: number } = {}) => {
    // The filter goes in the URL, so it must never carry an Aadhaar number. Use the POST search for that.
    if (params.q && params.q.replace(/\D/g, '').length >= 12) {
      return Promise.reject(new ApiError('VALIDATION_ERROR', AADHAAR_FILTER_MESSAGE, 400))
    }
    return api<PersonPage>(`/lists/${list}`, { query: params })
  },
  suggestions: () => api<Person[]>('/lists/party/suggestions'),
  suggest: (input: PersonInput) =>
    api<Person>('/lists/party/suggestions', { method: 'POST', ...json(input) }),
  confirm: (id: string) => api<Person>(`/lists/party/suggestions/${id}/confirm`, { method: 'POST' }),
  rejectSuggestion: (id: string) => api<null>(`/lists/party/suggestions/${id}/reject`, { method: 'POST' }),
  add: (list: ListName, input: PersonInput) =>
    api<Person>(`/lists/${list}/people`, { method: 'POST', ...json(input) }),
  update: (list: ListName, id: string, input: PersonUpdate) =>
    api<Person>(`/lists/${list}/people/${id}`, { method: 'PATCH', ...json(input) }),
  remove: (list: ListName, id: string) => api<null>(`/lists/${list}/people/${id}`, { method: 'DELETE' }),
}

export const requests = {
  check: (input: RequestInput) =>
    api<EligibilityResult>('/requests/check', { method: 'POST', ...json(input) }),
  submit: (input: RequestInput) => api<LorRequest>('/requests', { method: 'POST', ...json(input) }),
  queue: () => api<Queue>('/requests/queue'),
  get: (id: string) => api<LorRequest>(`/requests/${id}`),
  updateDates: (
    id: string,
    body: { darshanDate: string; accommodationFrom?: string | null; accommodationTo?: string | null },
  ) => api<LorRequest>(`/requests/${id}/dates`, { method: 'PATCH', ...json(body) }),
  approve: (id: string, idempotencyKey: string) =>
    api<{ request: LorRequest; letter: Letter }>(`/requests/${id}/approve`, {
      method: 'POST', ...json({ idempotencyKey }),
    }),
  approveAnyway: (id: string, reason: string, idempotencyKey: string) =>
    api<{ request: LorRequest; letter: Letter }>(`/requests/${id}/approve-anyway`, {
      method: 'POST', ...json({ reason, idempotencyKey }),
    }),
  reject: (id: string, reason?: string) =>
    api<LorRequest>(`/requests/${id}/reject`, { method: 'POST', ...json({ reason }) }),
}

export const letters = {
  list: (params: { page?: number; pageSize?: number } = {}) => api<LetterPage>('/letters', { query: params }),
  pdf: (id: string) => apiBlob(`/letters/${id}/pdf`),
  recordPrint: (id: string) => api<Letter>(`/letters/${id}/prints`, { method: 'POST' }),
  cancel: (id: string, reason: string) =>
    api<Letter>(`/letters/${id}/cancel`, { method: 'POST', ...json({ reason }) }),
}

export const priority = {
  list: () => api<LorRequest[]>('/priority-list'),
  remove: (id: string, reason: string) =>
    api<null>(`/priority-list/${id}`, { method: 'DELETE', ...json({ reason }) }),
}

export type HistoryFilters = {
  week?: string
  category?: Category
  status?: RequestStatus
  personId?: string
  page?: number
  pageSize?: number
}

export const history = {
  list: (filters: HistoryFilters = {}) => api<RequestPage>('/history', { query: filters }),
  person: (id: string) => api<Letter[]>(`/people/${id}/history`),
}

export const audit = {
  list: (filters: { user?: string; action?: string; from?: string; to?: string; page?: number; pageSize?: number } = {}) =>
    api<AuditPage>('/audit-log', { query: filters }),
}

export const settings = {
  get: () => api<Settings>('/settings'),
  put: (input: SettingsInput) => api<Settings>('/settings', { method: 'PUT', ...json(input) }),
  newTerm: (termStart: string, termEnd: string) =>
    api<Settings>('/settings/new-term', { method: 'POST', ...json({ termStart, termEnd }) }),
  uploadLetterhead: (file: File) => {
    const form = new FormData()
    form.append('file', file)
    return api<null>('/settings/letterhead', { method: 'PUT', form })
  },
  uploadSignature: (file: File) => {
    const form = new FormData()
    form.append('file', file)
    return api<null>('/settings/signature', { method: 'PUT', form })
  },
}
