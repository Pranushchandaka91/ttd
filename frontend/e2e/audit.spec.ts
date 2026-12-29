import { expect, test } from '@playwright/test'
import { SHOTS, signInAsPa, signInAsPolitician } from './helpers'

test('politician reads the audit log on desktop', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await signInAsPolitician(page)
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Audit log' }).click()
  await expect(page.getByRole('heading', { name: 'Audit log' })).toBeVisible()
  await expect(page.getByText('PA signed in')).toBeVisible()
  await expect(page.getByRole('button', { name: /edit|delete|export/i })).toHaveCount(0)
  await page.screenshot({ path: `${SHOTS}/audit-desktop.png` })
})

test('the PA typing the audit address sees Not allowed and no audit rows', async ({ page }) => {
  await signInAsPa(page)
  await expect(page.getByRole('navigation', { name: 'Main' })).not.toContainText('Audit')
  await page.goto('/audit')
  await expect(page.getByRole('heading', { name: 'Not allowed' })).toBeVisible()
  await expect(page.getByText('PA signed in')).toHaveCount(0)
})

// A real entry can carry a long reason and a long letter number. It must wrap, not push the page wider than the window.
for (const [width, height] of [[360, 740], [1280, 800]]) {
  test(`Audit log with a long entry fits at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await signInAsPolitician(page)
    const card = page.getByTestId('request-card').filter({ hasText: 'Test Person Echo' })
    await card.getByRole('heading', { name: 'Test Person Echo' }).getByRole('button').click()
    await card.getByRole('button', { name: 'Approve anyway', exact: true }).click()
    await page.getByRole('dialog').getByLabel('Reason').fill('Senior leader, approved in person after a long conversation about the pilgrimage')
    await page.getByRole('dialog').getByRole('button', { name: 'Approve anyway', exact: true }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Done' }).click()
    await page.goto('/audit')
    await expect(page.getByText(/Approved Test Person Echo anyway/)).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  })
}
