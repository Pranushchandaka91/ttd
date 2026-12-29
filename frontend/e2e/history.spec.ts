import { expect, test } from '@playwright/test'
import { SHOTS, signInAsPa, signInAsPolitician } from './helpers'

test('politician finds requests by status and opens one person on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await signInAsPolitician(page)
  await page.getByRole('button', { name: 'Toggle Sidebar' }).click()
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'History' }).click()
  await expect(page.getByRole('heading', { name: 'History' })).toBeVisible()
  await expect(page.getByRole('table', { name: 'Request history' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)

  await page.getByLabel('Status').selectOption({ label: 'Rejected' })
  await expect(page.getByText('Test Family Hotel')).toBeVisible()
  await expect(page.getByText('Test Person Alpha')).toHaveCount(0)
  await page.getByLabel('Status').selectOption({ label: 'All statuses' })

  await page.getByLabel('Find a person by name').fill('alpha')
  await page.getByRole('button', { name: 'Find', exact: true }).click()
  await page.getByRole('button', { name: /Test Person Alpha/ }).click()
  await expect(page.getByRole('heading', { name: 'Letters Test Person Alpha has received' })).toBeVisible()
  await expect(page.getByText('No letters yet.')).toBeVisible()

  const offScreen = await page.getByRole('main').getByRole('button').evaluateAll((els) =>
    els.map((e) => ({ t: e.getAttribute('aria-label') ?? e.textContent, r: e.getBoundingClientRect().right })).filter((b) => b.r > window.innerWidth))
  expect(offScreen).toEqual([])
  await page.screenshot({ path: `${SHOTS}/history-360.png`, fullPage: true })
})

test('the PA can read history and has nothing to change', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await signInAsPa(page)
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'History' }).click()
  await expect(page.getByRole('table', { name: 'Request history' })).toBeVisible()
  await expect(page.getByRole('button', { name: /Edit|Delete|Remove|Cancel|Approve|Reject|Print/ })).toHaveCount(0)
})
