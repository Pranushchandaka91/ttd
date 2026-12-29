import { expect, test } from '@playwright/test'
import { SHOTS, signInAsPa, signInAsPolitician } from './helpers'

test('politician removes a priority entry on a phone and the queue no longer pins it', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await signInAsPolitician(page)
  await page.getByRole('button', { name: 'Toggle Sidebar' }).click()
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Priority list' }).click()
  await expect(page.getByRole('heading', { name: 'Priority list' })).toBeVisible()
  await expect(page.getByText('Test Person Charlie')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  // On a phone every button must be on screen, not hidden off to the right of a wide table.
  const offScreen = await page.getByRole('main').getByRole('button').evaluateAll((els) =>
    els.map((e) => ({ t: e.getAttribute('aria-label') ?? e.textContent, r: e.getBoundingClientRect().right })).filter((b) => b.r > window.innerWidth))
  expect(offScreen).toEqual([])
  await page.screenshot({ path: `${SHOTS}/priority-360.png` })

  await page.getByRole('button', { name: 'Remove Test Person Charlie from the priority list' }).click()
  await page.getByRole('dialog').getByLabel('Reason').fill('Withdrew the request')
  await page.getByRole('dialog').getByRole('button', { name: 'Remove from priority list' }).click()
  await expect(page.getByText('Test Person Charlie')).toHaveCount(0)
})

test('the PA reads the priority list and cannot remove anything', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await signInAsPa(page)
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Priority list' }).click()
  await expect(page.getByText('Test Person Charlie')).toBeVisible()
  await expect(page.getByRole('button', { name: /Remove/ })).toHaveCount(0)
})
