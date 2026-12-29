import { expect, test } from '@playwright/test'
import { SHOTS, signInAsPa, signInAsPolitician } from './helpers'

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64')

test('politician changes a quota, uploads a letterhead, and both appear in the audit log', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await signInAsPolitician(page)
  await page.getByRole('button', { name: 'Toggle Sidebar' }).click()
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Settings' }).click()
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible()
  await page.screenshot({ path: `${SHOTS}/settings-360.png`, fullPage: true })

  await page.getByLabel('Party', { exact: true }).fill('6')
  await page.getByRole('button', { name: 'Save changes' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Party quota per week' })).toContainText('4 to 6')

  await page.getByLabel('Letterhead image').setInputFiles({ name: 'fake-letterhead.png', mimeType: 'image/png', buffer: PNG })
  await expect(page.getByAltText('Preview of the chosen letterhead image')).toBeVisible()
  await page.getByRole('button', { name: 'Upload letterhead image' }).click()
  await expect(page.getByText('Letterhead image uploaded and recorded in the audit log.')).toBeVisible()
  await expect(page.getByText('Letterhead image is on file')).toBeVisible()

  // No sideways scroll on a phone.
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)

  await page.getByRole('button', { name: 'Toggle Sidebar' }).click()
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Audit log' }).click()
  await expect(page.getByText(/Settings changed: party quota 4 to 6/)).toBeVisible()
  await expect(page.getByText('Uploaded the letterhead image')).toBeVisible()
})

test('the PA typing the settings address sees Not allowed', async ({ page }) => {
  await signInAsPa(page)
  await page.goto('/settings')
  await expect(page.getByRole('heading', { name: 'Not allowed' })).toBeVisible()
  await expect(page.getByLabel('Party', { exact: true })).toHaveCount(0)
})
