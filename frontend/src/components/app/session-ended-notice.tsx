import { Info } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'

/** Shown on a sign-in screen when the server ended the session while the person was working. */
export function SessionEndedNotice({ show }: { show: boolean }) {
  if (!show) return null
  return (
    <Alert role="status">
      <Info />
      <AlertTitle>Your session ended</AlertTitle>
      <AlertDescription>Sign in again to carry on. Anything you were typing was not saved.</AlertDescription>
    </Alert>
  )
}
