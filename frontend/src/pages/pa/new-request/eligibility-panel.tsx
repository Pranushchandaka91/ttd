import { CATEGORY_LABEL, type EligibilityResult } from '@/api/types'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { EligibilityFlag } from '@/components/app/eligibility-flag'
import { QuotaCounter } from '@/components/app/quota-counter'

/**
 * Read-only on purpose. The PA sees what the server decided and why; there is no control to change it.
 * DEFAULT pending client answer Q1: quota is shown next to eligibility, not folded into it.
 */
export function EligibilityPanel({ result }: { result: EligibilityResult }) {
  return (
    <Card aria-live="polite">
      <CardHeader>
        <CardTitle>Result</CardTitle>
        <CardDescription>Decided by the system. It cannot be changed here.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <EligibilityFlag flag={result.flag} reason={result.reason} newFriendsFamily={result.newFriendsFamily} />
        <div className="flex flex-col gap-1">
          <p className="text-sm text-muted-foreground">{CATEGORY_LABEL[result.quota.category]} this week</p>
          <QuotaCounter quota={result.quota} />
        </div>
        {result.flag === 'not_eligible' && (
          <Alert role="note">
            <AlertDescription>
              You can still submit. The request will reach the politician flagged Not eligible, with this reason.
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  )
}
