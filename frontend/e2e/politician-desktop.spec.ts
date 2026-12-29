import { expect, test } from '@playwright/test'
import { SHOTS, signInAsPolitician } from './helpers'

const future = new Date(Date.now() + 10 * 86_400_000).toISOString().slice(0, 10)

test('politician has the PA layout on a desktop, enters a request, then approves it from Approvals', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await signInAsPolitician(page)

  // Same sidebar as the PA, with Approvals first and the people waiting counted.
  const nav = page.getByRole('navigation', { name: 'Main' })
  for (const label of ['Approvals', 'New request', 'Search', 'Lists', 'Approved', 'History', 'Priority list', 'Settings', 'Audit log']) {
    await expect(nav.getByRole('link', { name: label })).toBeVisible()
  }
  await expect(nav.getByRole('listitem').filter({ hasText: 'Approvals' })).toContainText(/\d/)
  await page.screenshot({ path: `${SHOTS}/politician-desktop-approvals.png`, fullPage: true })

  // Everything the PA can do: enter a request for someone on the list.
  await nav.getByRole('link', { name: 'Search' }).click()
  await page.getByLabel(/Aadhaar number, phone/).fill('bravo')
  await page.getByRole('button', { name: 'Search' }).click()
  await page.getByRole('button', { name: 'New request' }).first().click()
  await expect(page).toHaveURL(/\/new$/)
  await page.getByLabel('Darshan date').fill(future)
  await page.getByRole('button', { name: 'VIP break darshanam' }).click()
  await page.getByRole('button', { name: 'Check eligibility' }).click()
  const panel = page.getByLabel('Eligibility result')
  await expect(panel).toContainText('Eligible')
  await panel.getByRole('button', { name: 'Submit request' }).click()
  await expect(page.getByText('Request sent to the politician')).toBeVisible()
  await page.screenshot({ path: `${SHOTS}/politician-desktop-new.png` })

  // And the extra: decide it. Bravo is now waiting under Approvals.
  await nav.getByRole('link', { name: /Approvals/ }).click()
  const bravo = page.getByTestId('request-card').filter({ hasText: 'Test Person Bravo' })
  await expect(bravo).toBeVisible()
  await bravo.getByRole('heading', { name: 'Test Person Bravo' }).getByRole('button').click()
  await bravo.getByRole('button', { name: 'Approve' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Approve' }).click()
  await expect(page.getByRole('dialog')).toContainText('Letter number')
})
