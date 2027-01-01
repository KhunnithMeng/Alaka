import { readFile } from 'node:fs/promises'
import { test, expect, type Page } from '@playwright/test'
import { signIn } from './helpers.js'

// The sample records end in December 2026
test.beforeEach(({ page }) => page.clock.setFixedTime(new Date(2026, 11, 30, 12)))

async function download(page: Page) {
  const started = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download CSV' }).click()
  const file = await started
  const lines = (await readFile(await file.path(), 'utf8')).split('\r\n')
  return { name: file.suggestedFilename(), lines }
}

test('exports the period shown on the report', async ({ page }) => {
  await signIn(page, '/report')
  await page.getByRole('button', { name: 'Export CSV' }).click()
  const dialog = page.getByRole('dialog', { name: 'Export data' })
  await expect(dialog.getByText('17 records will be exported.')).toBeVisible()
  const file = await download(page)
  expect(file.name).toBe('alaka-records-2026-12-01-to-2026-12-30.csv')
  expect(file.lines[0]).toBe('\uFEFFType,Date,Amount (USD),Category,Remark')
  expect(file.lines).toHaveLength(18)
  await expect(dialog).toBeHidden()
  await expect(page.getByText('Export started')).toBeVisible()
})

test('exports chosen records from the profile menu', async ({ page }) => {
  await signIn(page, '/categories')
  await page.getByRole('button', { name: /Sok Dara/ }).click()
  await page.getByRole('button', { name: 'Export data (CSV)' }).click()
  const dialog = page.getByRole('dialog', { name: 'Export data' })
  await expect(dialog.getByText('35 records will be exported.')).toBeVisible()
  await dialog.getByLabel('What to export').selectOption('Income only')
  await dialog.getByLabel('Period').selectOption('Custom dates')
  // January 1 to 28, with the keyboard
  for (const label of [/^From:/, /^To:/]) {
    await dialog.getByRole('button', { name: label }).click()
    await expect(dialog.locator('[tabindex="0"]')).toBeFocused()
    for (let month = 0; month < 11; month++) await page.keyboard.press('PageUp')
    await page.keyboard.press('Enter')
  }
  await expect(dialog.getByRole('button', { name: 'To: 28 Jan 2026' })).toBeFocused()
  await expect(dialog.getByText('Nothing to export. Try another period.')).toBeVisible()
  await expect(dialog.getByRole('button', { name: 'Download CSV' })).toBeDisabled()
  await dialog.getByLabel('Period').selectOption('All time')
  const file = await download(page)
  expect(file.name).toBe('alaka-income-all-time.csv')
  expect(file.lines).toHaveLength(13)
})

test('exports yearly history', async ({ page }) => {
  await signIn(page, '/report?view=history')
  await page.getByRole('button', { name: 'Export CSV' }).click()
  const file = await download(page)
  expect(file.name).toBe('alaka-yearly-history.csv')
  expect(file.lines.at(-1)).toBe('2024,1100.00,1350.00,-250.00,-23%')
})

test('prints only the report', async ({ page }) => {
  await signIn(page, '/report')
  await page.evaluate(`window.print = () => document.body.setAttribute('data-printed', '')`)
  await page.getByRole('button', { name: 'Export PDF' }).click()
  await expect(page.locator('body')).toHaveAttribute('data-printed', '')

  await page.emulateMedia({ media: 'print' })
  await expect(page.getByRole('heading', { name: 'Highlights', exact: true })).toBeVisible()
  await expect(page.getByRole('complementary')).toBeHidden()
  await expect(page.getByRole('button', { name: 'Export CSV' })).toBeHidden()
  await expect(page.getByRole('button', { name: 'This month' })).toBeHidden()
})
