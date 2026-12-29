export type SearchKind = 'aadhaar' | 'phone' | 'name'

/** Decides what the PA typed. Spaces and dashes are ignored for numbers. */
export function detectKind(raw: string): SearchKind {
  const digits = raw.replace(/[\s-]/g, '')
  if (/^\d{12}$/.test(digits)) return 'aadhaar'
  if (/^\d{10}$/.test(digits)) return 'phone'
  return 'name'
}

/** The value sent to the server: numbers are cleaned, names are trimmed. */
export function normalise(raw: string, kind: SearchKind): string {
  return kind === 'name' ? raw.trim() : raw.replace(/[\s-]/g, '')
}

export const KIND_HINT: Record<SearchKind, string> = {
  aadhaar: 'Searching by Aadhaar number',
  phone: 'Searching by phone number',
  name: 'Searching by name',
}
