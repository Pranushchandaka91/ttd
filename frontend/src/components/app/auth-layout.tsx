import type { ReactNode } from 'react'
import { BrandMark } from '@/components/app/brand-mark'

/** A field of empty slot pips (the quota squares), drawn as an SVG pattern and faded toward the bottom. */
const PIP_FIELD =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='28' height='28'%3E%3Crect x='8.5' y='8.5' width='11' height='11' rx='2' fill='none' stroke='white' stroke-opacity='0.11'/%3E%3C/svg%3E\")"

const STEPS = [
  { n: '1', title: 'Enter', text: 'The assistant records the request and sees at once if the person is eligible.' },
  { n: '2', title: 'Approve', text: 'Only the politician decides, from a single queue.' },
  { n: '3', title: 'Print', text: 'An approved letter gets a number that never changes.' },
] as const

/**
 * Split-screen frame for the sign-in pages: a teal brand panel on large screens, the form on the right.
 * The panel uses paragraphs, not headings, so the form's h1 stays the page's only title.
 */
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="grid min-h-svh bg-background lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-teal-strong p-12 text-white lg:flex">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 mask-[linear-gradient(to_bottom,black_30%,transparent_95%)]"
          style={{ backgroundImage: PIP_FIELD }}
        />
        <BrandMark tone="inverse" className="relative" />

        <div className="relative flex max-w-md flex-col gap-8">
          <div className="flex flex-col gap-3">
            <p className="text-[1.75rem] leading-9 font-medium">Request, approve, print. One register for every darshan letter.</p>
            <p className="text-sm leading-6 text-white/80">
              Requests are entered by the office and decided only by the politician.
            </p>
          </div>
          <ol className="flex flex-col gap-4 border-t border-white/20 pt-6">
            {STEPS.map((s) => (
              <li key={s.n} className="grid grid-cols-[1.5rem_1fr] gap-x-3">
                <span className="data pt-px text-sm text-white/80">{s.n}</span>
                <p className="text-sm leading-5">
                  <span className="font-medium">{s.title}.</span> <span className="text-white/80">{s.text}</span>
                </p>
              </li>
            ))}
          </ol>
        </div>

        <p className="relative text-xs text-white/80">Private to the office. Accounts are issued by the politician's office.</p>
      </aside>

      <div className="relative flex flex-col bg-[radial-gradient(60rem_40rem_at_50%_-10%,var(--teal-soft),transparent_70%)]">
        <header className="flex h-16 items-center px-5 lg:hidden">
          <BrandMark />
        </header>
        <div className="flex flex-1 items-center justify-center px-4 pt-2 pb-10 sm:px-8 lg:py-12">
          <div className="w-full max-w-[26rem]">{children}</div>
        </div>
        <p className="px-5 pb-6 text-center text-xs text-muted-foreground lg:hidden">Accounts are issued by the politician's office.</p>
      </div>
    </main>
  )
}
