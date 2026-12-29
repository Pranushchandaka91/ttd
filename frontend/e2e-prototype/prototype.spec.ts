import { expect, test, type Page } from '@playwright/test'
import { signInAsPa, signInAsPolitician } from '../e2e/helpers'

/**
 * Walks the prototype build (the file the client is given) through both flows and every screen in spec §5.
 * Every screen must carry the "Prototype, fake data" banner, sit below it, and fit the width of the window.
 */
const future = new Date(Date.now() + 10 * 86_400_000).toISOString().slice(0, 10)
const visited: string[] = []

async function checkScreen(page: Page, label: string) {
  const banner = page.getByRole('region', { name: 'Prototype notice' })
  await expect(banner, `${label}: banner`).toContainText('Prototype, fake data')
  const bottom = (await banner.boundingBox())!.y + (await banner.boundingBox())!.height
  const top = await page.locator('h1').first().boundingBox()
  expect(top, `${label}: has a heading`).not.toBeNull()
  expect(top!.y, `${label}: heading is not hidden under the banner`).toBeGreaterThanOrEqual(bottom)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${label}: fits the width`).toBe(true)
  visited.push(label)
}

async function go(page: Page, link: string, heading: string | RegExp, label: string) {
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: link, exact: true }).click()
  await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible()
  await checkScreen(page, label)
}

async function signOut(page: Page) {
  await page.getByRole('button', { name: 'Sign out' }).click()
  await expect(page).toHaveURL(/\/login/)
}

test('the prototype build runs the whole PA and politician flow with the banner on every screen', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })

  // ---- Login screens
  await page.goto('/login')
  await expect(page.getByLabel('Username')).toBeVisible()
  await checkScreen(page, 'PA login')
  await page.goto('/login/politician')
  await expect(page.getByRole('button', { name: 'Sign in with passkey' })).toBeVisible()
  await checkScreen(page, 'Politician login')

  // ---- PA: search, new request, eligibility result, submit
  await signInAsPa(page)
  await checkScreen(page, 'New request')
  await go(page, 'Search', /Search/, 'Search')
  await page.getByLabel(/Aadhaar number, phone/).fill('bravo')
  await page.getByRole('button', { name: 'Search' }).click()
  await expect(page.getByRole('table')).toBeVisible()
  await page.getByRole('button', { name: 'New request' }).first().click()
  await expect(page).toHaveURL(/\/pa\/new$/)
  await page.getByLabel('Darshan date').fill(future)
  await page.getByRole('button', { name: 'VIP break darshanam' }).click()
  await page.getByRole('button', { name: 'Check eligibility' }).click()
  const panel = page.getByLabel('Eligibility result')
  await expect(panel).toContainText('Eligible')
  await panel.getByRole('button', { name: 'Submit request' }).click()
  await expect(page.getByText('Request sent to the politician')).toBeVisible()
  await go(page, 'Lists', /Lists/, 'PA lists')
  await go(page, 'Approved', /Approved/, 'PA approved (empty)')
  await go(page, 'History', /History/, 'PA history')
  await go(page, 'Priority list', /Priority list/, 'PA priority list')
  await signOut(page)

  // ---- Politician: queue, approve, approve anyway, reject
  await signInAsPolitician(page)
  await expect(page.getByRole('heading', { level: 1, name: 'Approvals' })).toBeVisible()
  await expect(page.getByRole('region', { name: 'Party' })).toContainText('slots left')
  await checkScreen(page, 'Approvals (three groups)')
  const decide = async (name: string, first: string, confirm: string, reason?: string) => {
    const card = page.getByTestId('request-card').filter({ hasText: name })
    await card.getByRole('heading', { name }).getByRole('button').click()
    await card.getByRole('button', { name: first, exact: true }).click()
    if (reason) await page.getByRole('dialog').getByLabel('Reason').fill(reason)
    await page.getByRole('dialog').getByRole('button', { name: confirm, exact: true }).click()
  }
  await decide('Test Person Alpha', 'Approve', 'Approve')
  await page.getByRole('dialog').getByRole('button', { name: 'Done' }).click()
  await decide('Test Person Echo', 'Approve anyway', 'Approve anyway', 'Senior leader, approved in person')
  await page.getByRole('dialog').getByRole('button', { name: 'Done' }).click()
  await decide('Test Newcomer India', 'Reject', 'Reject')
  await expect(page.getByRole('dialog').getByRole('heading', { name: 'Rejected' })).toBeVisible()
  await page.getByRole('dialog').getByRole('button', { name: 'Done' }).click()

  // ---- Politician: every other screen
  await go(page, 'Lists', /Lists/, 'Politician lists')
  await go(page, 'Settings', /Settings/, 'Settings')
  await go(page, 'Priority list', /Priority list/, 'Politician priority list')
  await go(page, 'Audit log', /Audit log/, 'Audit log')
  await go(page, 'History', /History/, 'Politician history')
  // Cancel a letter
  await page.getByRole('button', { name: 'Cancel the letter for Test Person Echo' }).click()
  await page.getByRole('dialog').getByLabel('Reason').fill('Prototype walkthrough')
  await page.getByRole('dialog').getByRole('button', { name: 'Cancel letter' }).click()
  await expect(page.getByRole('row').filter({ hasText: 'Test Person Echo' })).toContainText('Cancelled')
  await signOut(page)

  // ---- PA: Approved list and print (a sample PDF opens in a new tab)
  await signInAsPa(page)
  await go(page, 'Approved', /Approved/, 'PA approved (with letters)')
  const row = page.getByRole('row').filter({ hasText: 'Test Person Alpha' })
  const popup = page.waitForEvent('popup')
  await row.getByRole('button', { name: /^Print/ }).click()
  expect((await popup).url()).toMatch(/^about:blank|^blob:/)
  await expect(row.getByRole('button', { name: /^Reprint/ })).toBeVisible()
  const pdf = await page.evaluate(async () => {
    const list = await (await fetch('/api/letters')).json()
    const id = list.data.items.find((l: { personName: string }) => l.personName === 'Test Person Alpha').id
    const res = await fetch(`/api/letters/${id}/pdf`)
    return { type: res.headers.get('content-type'), start: (await res.text()).slice(0, 5) }
  })
  expect(pdf).toEqual({ type: 'application/pdf', start: '%PDF-' })

  // Every screen in spec section 5 was reached and checked.
  for (const screen of ['PA login', 'Politician login', 'Search', 'New request', 'PA lists', 'PA approved (with letters)', 'Approvals (three groups)',
    'Politician lists', 'Settings', 'Politician history', 'Politician priority list', 'Audit log']) {
    expect(visited, screen).toContain(screen)
  }
})

test('the banner is on a phone too, and Start again restores the sample data', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await signInAsPolitician(page)
  await expect(page.getByRole('region', { name: 'Prototype notice' })).toContainText('Prototype, fake data')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  const card = page.getByTestId('request-card').filter({ hasText: 'Test Person Alpha' })
  await card.getByRole('heading', { name: 'Test Person Alpha' }).getByRole('button').click()
  await card.getByRole('button', { name: 'Reject', exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Reject', exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Done' }).click()
  await expect(page.getByRole('heading', { name: 'Test Person Alpha' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Start again' }).click()
  await signInAsPolitician(page)
  await expect(page.getByRole('heading', { name: 'Test Person Alpha' })).toBeVisible()
})
