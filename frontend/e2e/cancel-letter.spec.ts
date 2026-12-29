import { expect, test } from '@playwright/test'
import { SHOTS, signInAsPa, signInAsPolitician } from './helpers'

test('politician cancels a letter; history, the quota counter and the PA Approved list all follow', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await signInAsPolitician(page)
  const party = page.getByRole('region', { name: 'Party' })
  const card = page.getByTestId('request-card').filter({ hasText: 'Test Person Alpha' })
  await card.getByRole('heading', { name: 'Test Person Alpha' }).getByRole('button').click()
  await card.getByRole('button', { name: 'Approve' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Approve' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Done' }).click()
  await expect(party).toContainText('3 of 4 slots left')

  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'History' }).click()
  await page.getByRole('button', { name: 'Cancel the letter for Test Person Alpha' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Reason').fill('Issued in error')
  await page.waitForTimeout(500)
  await page.screenshot({ path: `${SHOTS}/cancel-dialog.png` })
  await dialog.getByRole('button', { name: 'Cancel letter' }).click()
  const row = page.getByRole('row').filter({ hasText: 'Test Person Alpha' })
  await expect(row).toContainText('Cancelled')
  await expect(row).toContainText('Lr.No. MOCK-0001')
  await expect(row.getByRole('button', { name: /Cancel the letter/ })).toHaveCount(0)

  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Approvals' }).click()
  await expect(page.getByRole('region', { name: 'Party' })).toContainText('4 of 4 slots left')

  await page.getByRole('button', { name: 'Sign out' }).click()
  await signInAsPa(page)
  await page.goto('/pa/approved')
  const letter = page.getByRole('row').filter({ hasText: 'Lr.No. MOCK-0001' })
  await expect(letter).toContainText('Cancelled')
  await expect(letter.getByRole('button', { name: /Print/ })).toHaveCount(0)
  await page.goto('/pa/history')
  await expect(page.getByRole('button', { name: /Cancel the letter/ })).toHaveCount(0)
})

// A real letter number is long and cannot wrap at a space. It must not push the table off the screen.
for (const [width, height] of [[360, 740], [1280, 800]]) {
  test(`History with a letter in it fits at ${width} px, and Cancel stays on screen`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await signInAsPolitician(page)
    const card = page.getByTestId('request-card').filter({ hasText: 'Test Person Alpha' })
    await card.getByRole('heading', { name: 'Test Person Alpha' }).getByRole('button').click()
    await card.getByRole('button', { name: 'Approve' }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Approve' }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Done' }).click()
    await page.goto('/history')
    await expect(page.getByRole('button', { name: 'Cancel the letter for Test Person Alpha' })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
    const offScreen = await page.getByRole('main').getByRole('button').evaluateAll((els) =>
      els.map((e) => ({ t: e.getAttribute('aria-label') ?? e.textContent, r: e.getBoundingClientRect().right })).filter((b) => b.r > window.innerWidth))
    expect(offScreen).toEqual([])
    await page.screenshot({ path: `${SHOTS}/history-letter-${width}.png`, fullPage: true })
  })
}
