import type { Page } from '@playwright/test'

export async function signInAsPa(page: Page) {
  await page.goto('/login')
  await page.getByLabel('Username').fill('pa')
  await page.getByLabel('Password').fill('demo-password')
  await page.getByRole('button', { name: 'Continue' }).click()
  await page.getByLabel('Authenticator code').fill('123456')
  await page.getByRole('button', { name: 'Verify' }).click()
  await page.waitForURL(/\/pa\/new$/)
}

export async function signInAsPolitician(page: Page) {
  await page.goto('/login/politician')
  await page.getByRole('button', { name: 'Sign in with passkey' }).click()
  await page.waitForURL(/\/queue$/)
}

export const SHOTS = process.env.SHOT_DIR ?? 'e2e/screenshots'
