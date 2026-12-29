const DATE = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
const DATE_TIME = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata',
})

/** "2026-03-12" -> "12 Mar 2026". Dates without a time are treated as calendar dates, not instants. */
export function formatDate(value?: string | null): string {
  if (!value) return ''
  return DATE.format(new Date(value.length === 10 ? `${value}T00:00:00Z` : value))
}

/** An instant, shown in Indian time. */
export function formatDateTime(value?: string | null): string {
  return value ? DATE_TIME.format(new Date(value)) : ''
}

/** Today's calendar date in India. toISOString() is UTC and would be a day behind until 05:30 IST. */
export const todayIso = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date())
