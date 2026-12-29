import { CircleAlert } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { ApiError } from '@/api/client'
import { UserError } from '@/lib/user-error'

const TITLE: Partial<Record<ApiError['code'], string>> = {
  QUOTA_EXHAUSTED: 'No slots left',
  FORBIDDEN: 'Not allowed',
  UNAUTHENTICATED: 'Signed out',
  ALREADY_DECIDED: 'Already decided',
  DUPLICATE_THIS_WEEK: 'Already requested this week',
  TOO_MANY_ATTEMPTS: 'Too many attempts',
  NETWORK: 'No connection',
  LETTER_CANCELLED: 'Letter cancelled',
}

/** One place that turns an error from the server into words. The message text comes from the server. */
export function ErrorBanner({ error, titles }: { error: unknown; titles?: Partial<Record<ApiError['code'], string>> }) {
  if (!error) return null
  const api = error instanceof ApiError ? error : null
  // `titles` lets one screen word a code for its own context (the sign-in page says "Could not sign in", not "Signed out").
  const title = (api && (titles?.[api.code] ?? TITLE[api.code])) ?? (error instanceof UserError ? error.title : 'Something went wrong')
  const message = api?.message ?? (error instanceof UserError ? error.message : 'Something went wrong. Try again.')
  return (
    <Alert variant="destructive" role="alert">
      <CircleAlert />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  )
}
