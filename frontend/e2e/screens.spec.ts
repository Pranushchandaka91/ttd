import { test } from '@playwright/test'
import { SHOTS, signInAsPa, signInAsPolitician } from './helpers'

// Captures every built screen for visual review. Not an assertion test: it only fails if a screen cannot load.
test('PA screens at desktop width', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/login')
  await page.getByRole('heading').first().waitFor(); await page.waitForTimeout(400)
  await page.screenshot({ path: `${SHOTS}/v-login-pa.png` })
  await signInAsPa(page)
  for (const [path, name] of [['/pa/new', 'new'], ['/pa/search', 'search'], ['/pa/lists', 'lists'], ['/pa/approved', 'approved']] as const) {
    await page.goto(path)
    await page.waitForLoadState('networkidle')
    await page.screenshot({ path: `${SHOTS}/v-pa-${name}.png`, fullPage: true })
  }
})

test('politician screens at phone width', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await page.goto('/login/politician')
  await page.getByRole('heading').first().waitFor(); await page.waitForTimeout(400)
  await page.screenshot({ path: `${SHOTS}/v-login-pol.png` })
  await signInAsPolitician(page)
  await page.waitForLoadState('networkidle')
  await page.screenshot({ path: `${SHOTS}/v-pol-queue.png`, fullPage: true })
})

test('Approved list with letters, after the politician approves two requests', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await signInAsPolitician(page)
  for (const name of ['Test Person Alpha', 'Test Walkin Juliet']) {
    const row = page.getByTestId('request-card').filter({ hasText: name })
    await row.getByRole('heading', { name }).getByRole('button').click()
    await row.getByRole('button', { name: 'Approve' }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Approve' }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Done' }).click()
  }
  // On a phone, Sign out sits in the menu.
  await page.getByRole('button', { name: 'Toggle Sidebar' }).click()
  await page.getByRole('button', { name: 'Sign out' }).click()
  await page.setViewportSize({ width: 1440, height: 900 })
  await signInAsPa(page)
  await page.goto('/pa/approved')
  await page.getByText('Lr.No. MOCK-0001').waitFor()
  await page.screenshot({ path: `${SHOTS}/v-pa-approved-rows.png` })
})
