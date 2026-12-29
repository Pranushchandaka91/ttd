import { expect, test } from '@playwright/test'
import { signInAsPa } from './helpers'

test('PA sees both lists with masked Aadhaar and no way to add, edit or remove anyone', async ({ page }) => {
  await signInAsPa(page)
  await page.goto('/pa/lists')
  await expect(page.getByText('Test Person Alpha')).toBeVisible()
  await expect(page.getByText('XXXX-XXXX-0001')).toBeVisible()

  for (const tab of ['Party', 'Friends & Family']) {
    await page.getByRole('tab', { name: tab }).click()
    await expect(page.getByRole('table', { name: tab === 'Party' ? 'Party list' : 'Friends and Family list' })).toBeVisible()
    const controls = await page.getByRole('main').getByRole('button').allTextContents()
    expect(controls.filter((t) => /edit|delete|remove|add person/i.test(t))).toEqual([])
    await expect(page.getByRole('main').getByRole('checkbox')).toHaveCount(0)
  }

  // The only write the PA has here is a suggestion, and it stays pending until the politician confirms it.
  await page.getByRole('tab', { name: 'Party' }).click()
  await page.getByRole('button', { name: 'Suggest a person' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Name', { exact: true }).fill('Test Suggested Kilo')
  await dialog.getByRole('button', { name: 'MPTC' }).click()
  await dialog.getByLabel('Mandal or village').fill('Test Mandal')
  await dialog.getByLabel('Phone').fill('9111111111')
  await dialog.getByLabel('Aadhaar number').fill('999988887777')
  await dialog.getByRole('button', { name: 'Send suggestion' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  const row = page.getByRole('row', { name: /Test Suggested Kilo/ })
  await expect(row).toBeVisible()
  await expect(row.getByText('Pending, awaiting confirmation')).toBeVisible()
  await expect(row).toContainText('XXXX-XXXX-7777')
  expect(page.url()).not.toContain('9999')
  expect(await page.evaluate(() => JSON.stringify(sessionStorage) + JSON.stringify(localStorage))).not.toContain('999988887777')
})
