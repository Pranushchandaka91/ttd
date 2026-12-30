import { expect, test } from '@playwright/test'
import { signInAsPa, signInAsPolitician } from './helpers'

// Ticket 33: the server ends the session while someone is working. The next call returns 401 and the
// person must be sent to sign-in, then brought back, instead of staying on a screen that no longer works.

test('PA whose session ended is sent to sign-in with a notice, then brought back', async ({ page }) => {
  await signInAsPa(page)
  await page.waitForLoadState('networkidle')
  // End the session on the server without telling the app, then move to another screen inside the app.
  await page.evaluate(() => fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }))
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Approved' }).click()

  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible()
  await expect(page.getByText('Your session ended')).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Main' })).toHaveCount(0)

  await page.getByLabel('Username').fill('pa')
  await page.getByLabel('Password').fill('demo-password')
  await page.getByRole('button', { name: 'Continue' }).click()
  await page.getByLabel('Authenticator code').fill('123456')
  await page.getByRole('button', { name: 'Verify' }).click()
  await expect(page).toHaveURL(/\/pa\/approved$/)
  await expect(page.getByText('Your session ended')).toHaveCount(0)
})

test('politician on a phone is sent to the passkey sign-in and brought back to History', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await signInAsPolitician(page)
  // Let the queue and the waiting count finish loading, so no earlier request meets the 401 first.
  await expect(page.getByRole('heading', { name: 'Approvals' })).toBeVisible()
  await page.waitForLoadState('networkidle')
  await page.evaluate(() => fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }))
  // Move to History inside the app (no page load), the way a tap on the menu would.
  await page.evaluate(() => {
    history.pushState({}, '', '/history')
    window.dispatchEvent(new PopStateEvent('popstate'))
  })

  await expect(page).toHaveURL(/\/login\/politician$/)
  await expect(page.getByText('Your session ended')).toBeVisible()
  await page.getByRole('button', { name: 'Sign in with passkey' }).click()
  await expect(page).toHaveURL(/\/history$/)
})
