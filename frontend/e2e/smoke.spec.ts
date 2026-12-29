import { expect, test } from '@playwright/test'

test('signed-out visitor sees the sign-in screen', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible()
})
