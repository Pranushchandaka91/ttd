import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty'

/** Placeholder for a screen whose ticket has not been built yet. Removed screen by screen. */
export default function ComingSoon({ name }: { name: string }) {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyTitle>{name}</EmptyTitle>
        <EmptyDescription>This screen is not built yet.</EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}
