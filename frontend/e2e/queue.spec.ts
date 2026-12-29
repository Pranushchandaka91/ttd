import { expect, test } from '@playwright/test'
import { SHOTS, signInAsPolitician } from './helpers'

test.use({ viewport: { width: 360, height: 740 } })

test('politician reviews and approves on a phone', async ({ page }) => {
  await signInAsPolitician(page)
  await expect(page.getByRole('heading', { name: 'Party', level: 2 })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false)
  await page.screenshot({ path: `${SHOTS}/queue-360.png`, fullPage: true })

  // Every tap target on the queue is at least 44px tall.
  const small = await page.getByRole('button').evaluateAll((els) =>
    els.map((e) => ({ t: e.textContent, h: e.getBoundingClientRect().height })).filter((b) => b.h > 0 && b.h < 44))
  expect(small).toEqual([])

  const alpha = page.getByTestId('request-card').filter({ hasText: 'Test Person Alpha' })
  await alpha.getByRole('heading', { name: 'Test Person Alpha' }).getByRole('button').click()
  await alpha.getByRole('button', { name: 'Approve' }).click()
  await page.screenshot({ path: `${SHOTS}/approve-dialog-360.png` })
  await page.getByRole('dialog').getByRole('button', { name: 'Approve' }).click()
  await expect(page.getByRole('dialog')).toContainText('Lr.No. MOCK-0001')
  await page.getByRole('button', { name: 'Done' }).click()
  await expect(page.getByRole('heading', { name: 'Test Person Alpha' })).toHaveCount(0)
})
