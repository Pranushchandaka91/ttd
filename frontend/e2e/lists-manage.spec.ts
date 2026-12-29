import { expect, test } from '@playwright/test'
import { SHOTS, signInAsPa, signInAsPolitician } from './helpers'

test('politician confirms a suggestion, edits and removes a person on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await signInAsPolitician(page)
  await page.getByRole('button', { name: 'Toggle Sidebar' }).click()
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Lists' }).click()
  await expect(page.getByRole('heading', { name: 'Lists' })).toBeVisible()

  // On a phone every button must be on screen, not hidden off to the right of a wide table.
  const offScreen = await page.getByRole('main').getByRole('button').evaluateAll((els) =>
    els.map((e) => ({ t: e.getAttribute('aria-label') ?? e.textContent, r: e.getBoundingClientRect().right })).filter((b) => b.r > window.innerWidth))
  expect(offScreen).toEqual([])
  await page.getByRole('button', { name: 'Confirm Test Person Foxtrot' }).click()
  await expect(page.getByRole('table', { name: 'Pending suggestions' })).toHaveCount(0)

  await page.getByRole('button', { name: 'Edit Test Person Alpha' }).click()
  await expect(page.getByRole('dialog').getByText('XXXX-XXXX-0001')).toBeVisible()
  await page.waitForTimeout(500) // the dialog scales in; measure and capture once it has settled
  await page.screenshot({ path: `${SHOTS}/lists-edit-360.png` })
  // Every control in the form is a comfortable tap target.
  const small = await page.getByRole('dialog').getByRole('button').evaluateAll((els) =>
    els.map((e) => ({ t: e.textContent, h: e.getBoundingClientRect().height })).filter((b) => b.h > 0 && b.h < 44))
  expect(small).toEqual([])
  await page.getByRole('dialog').getByRole('button', { name: 'Save changes' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)

  await page.getByRole('button', { name: 'Remove Test Person Bravo' }).click()
  await expect(page.getByRole('dialog')).toContainText('They will no longer be eligible')
  await page.getByRole('dialog').getByRole('button', { name: 'Remove Test Person Bravo' }).click()
  await expect(page.getByText('Test Person Bravo')).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})

test('the PA has no management controls and cannot reach the politician Lists address', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await signInAsPa(page)
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Lists' }).click()
  await expect(page.getByText('Test Person Alpha')).toBeVisible()
  await expect(page.getByRole('button', { name: /^(Edit|Remove|Add a person)/ })).toHaveCount(0)
  await page.goto('/lists')
  await expect(page.getByRole('heading', { name: 'Not allowed' })).toBeVisible()
})
