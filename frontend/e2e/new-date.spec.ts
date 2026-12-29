import { expect, test } from '@playwright/test'
import { SHOTS, signInAsPa, signInAsPolitician } from './helpers'

const inDays = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10)

test('politician is blocked, the PA confirms a new date, then the politician can approve', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await signInAsPolitician(page)
  const card = page.getByTestId('request-card').filter({ hasText: 'Test Person Delta' })
  await card.getByRole('heading', { name: 'Test Person Delta' }).getByRole('button').click()
  await expect(card).toContainText('Waiting for the PA to confirm a new date')
  await expect(card.getByRole('button', { name: 'Approve' })).toHaveCount(0)

  await page.getByRole('button', { name: 'Toggle Sidebar' }).click()
  await page.getByRole('button', { name: 'Sign out' }).click()

  await page.setViewportSize({ width: 1280, height: 800 })
  await signInAsPa(page)
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Priority list' }).click()
  await expect(page.getByText('Needs a new date')).toBeVisible()
  await page.getByRole('button', { name: 'Set a new darshan date for Test Person Delta' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('New darshan date').fill(inDays(4))
  await page.waitForTimeout(500)
  await page.screenshot({ path: `${SHOTS}/new-date-dialog.png` })
  await dialog.getByRole('button', { name: 'Save new date' }).click()
  await expect(page.getByText('Needs a new date')).toHaveCount(0)

  await page.getByRole('button', { name: 'Sign out' }).click()
  await signInAsPolitician(page)
  const again = page.getByTestId('request-card').filter({ hasText: 'Test Person Delta' })
  await again.getByRole('heading', { name: 'Test Person Delta' }).getByRole('button').click()
  await expect(again.getByRole('button', { name: 'Approve' })).toBeVisible()
})
