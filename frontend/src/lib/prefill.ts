/**
 * Hands a typed value from the search screen to the request form.
 * Held in memory only: router state and storage can end up on disk, and a typed Aadhaar number must not.
 */
export type Prefill = { name?: string; aadhaar?: string; cellNumber?: string; personId?: string; personLabel?: string; category?: 'party' | 'friends_family' | 'darshan_300' }

let held: Prefill | null = null

export const setPrefill = (p: Prefill) => { held = p }

/** Returns the held value once and forgets it. */
export function takePrefill(): Prefill | null {
  const p = held
  held = null
  return p
}
