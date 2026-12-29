import { expect, test } from '@playwright/test'

const SHOTS = process.env.SHOT_DIR ?? 'e2e/screenshots'

test('PA signs in and sees the desktop shell without politician-only links', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  await page.getByLabel('Username').fill('pa')
  await page.getByLabel('Password').fill('demo-password')
  await page.getByRole('button', { name: 'Continue' }).click()
  await page.getByLabel('Authenticator code').fill('123456')
  await page.getByRole('button', { name: 'Verify' }).click()
  const nav = page.getByRole('navigation', { name: 'Main' })
  await expect(nav).toContainText('New request')
  await expect(nav).not.toContainText('Audit log')
  await expect(nav).not.toContainText('Settings')
  await page.screenshot({ path: `${SHOTS}/pa-desktop.png` })
  // Typing a politician URL by hand shows the PA a Not allowed page, with a way back (ticket 21).
  await page.goto('/audit')
  await expect(page.getByRole('heading', { name: 'Not allowed' })).toBeVisible()
  await page.getByRole('link', { name: 'Go to your screens' }).click()
  await expect(page).toHaveURL(/\/pa\/new$/)
})

test('politician on a 360px phone: menu button opens the same navigation, with 44px rows and no side scroll', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await page.goto('/login/politician')
  await page.screenshot({ path: `${SHOTS}/politician-login-360.png` })
  await page.getByRole('button', { name: 'Sign in with passkey' }).click()
  await page.waitForURL(/\/queue$/)
  await page.screenshot({ path: `${SHOTS}/politician-360.png` })
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false)

  const menu = page.getByRole('button', { name: 'Toggle Sidebar' })
  expect((await menu.boundingBox())!.height).toBeGreaterThanOrEqual(44)
  await menu.click()
  const nav = page.getByRole('navigation', { name: 'Main' })
  await expect(nav).toContainText('Approvals')
  const links = nav.getByRole('link')
  expect(await links.allTextContents()).toEqual(expect.arrayContaining([
    expect.stringContaining('Approvals'), 'New request', 'Search', 'Lists', 'Approved', 'History', 'Priority list', 'Settings', 'Audit log',
  ]))
  for (const box of await links.evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON()))) {
    expect(box.height).toBeGreaterThanOrEqual(44)
  }
  await page.waitForTimeout(500) // let the slide-in finish
  await page.screenshot({ path: `${SHOTS}/politician-menu-360.png` })
  // Choosing a destination closes the menu again.
  await nav.getByRole('link', { name: 'Search' }).click()
  await expect(page).toHaveURL(/\/search$/)
  await expect(nav).toBeHidden()
})
