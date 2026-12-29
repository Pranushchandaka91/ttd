import { Link } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'

/**
 * Shown when someone signed in as one role types the address of the other role's screen.
 * A courtesy only: the server refuses the same request with 403 whatever this page does.
 */
export default function NotAllowed({ homePath }: { homePath: string }) {
  return (
    <main className="mx-auto flex min-h-svh max-w-sm flex-col items-center justify-center gap-4 p-6 text-center">
      <ShieldAlert aria-hidden className="size-8 text-muted-foreground" />
      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-medium">Not allowed</h1>
        <p className="text-sm text-muted-foreground">Your account cannot open this screen.</p>
      </div>
      <Button className="h-11" render={<Link to={homePath} />}>Go to your screens</Button>
    </main>
  )
}
