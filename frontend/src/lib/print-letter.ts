import { letters } from '@/api/endpoints'
import type { Letter } from '@/api/types'
import { UserError } from './user-error'

/**
 * Opens the server-made PDF for printing. The frontend never builds any letter content.
 * The tab is opened first, inside the click, because browsers block a tab opened after an await.
 * The print is recorded on the server before the PDF is fetched, so a print is never unlogged.
 */
export async function printLetter(letter: Letter): Promise<Letter> {
  const tab = window.open('', '_blank')
  if (!tab) throw new UserError('The browser blocked the new tab. Allow pop-ups for this site and try again.', 'Could not print')
  try {
    const updated = await letters.recordPrint(letter.id)
    const blob = await letters.pdf(letter.id)
    const url = URL.createObjectURL(blob)
    tab.location.href = url
    setTimeout(() => URL.revokeObjectURL(url), 60_000) // long enough for the tab to load it
    return updated
  } catch (e) {
    tab.close()
    throw e
  }
}
