import { expect, test } from '@playwright/test'
import { SHOTS, signInAsPa } from './helpers'

const future = new Date(Date.now() + 10 * 86_400_000).toISOString().slice(0, 10)

test('PA searches, starts a request, sees the result and submits', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await signInAsPa(page)

  await page.getByRole('link', { name: 'Search' }).click()
  await page.getByLabel(/Aadhaar number, phone/).fill('bravo')
  await page.getByRole('button', { name: 'Search' }).click()
  await expect(page.getByRole('table')).toBeVisible()
  await page.screenshot({ path: `${SHOTS}/pa-search.png` })

  await page.getByRole('button', { name: 'New request' }).first().click()
  await expect(page).toHaveURL(/\/pa\/new$/)
  await page.getByLabel('Darshan date').fill(future)
  await page.getByRole('button', { name: 'VIP break darshanam' }).click()
  await page.getByRole('button', { name: 'Check eligibility' }).click()
  const panel = page.getByLabel('Eligibility result')
  await expect(panel).toContainText(/Eligible|Not eligible/)
  await page.screenshot({ path: `${SHOTS}/pa-new-request.png` })

  await expect(panel).toContainText('Eligible')
  await panel.getByRole('button', { name: 'Submit request' }).click()
  await expect(page.getByText('Request sent to the politician')).toBeVisible()
  // No full Aadhaar number anywhere on the page or in storage.
  const body = await page.locator('body').innerText()
  expect(body).not.toMatch(/\b\d{4}[ -]?\d{4}[ -]?\d{4}\b/)
  const stored = await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }))
  expect(stored).not.toMatch(/\d{12}/)
  expect(page.url()).not.toMatch(/\d{10,}/)
})
