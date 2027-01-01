import { test, expect } from '@playwright/test'
import { signIn } from './helpers.js'

test.beforeEach(({ page }) => page.clock.setFixedTime(new Date(2026, 11, 30, 12)))

test('shows and records amounts in riel', async ({ page }) => {
  await signIn(page, '/settings')
  await page.getByLabel('Currency').selectOption('KHR (៛)')
  await expect(page.getByText('Converted at $1 = ៛4,100')).toBeVisible()
  await expect(page.getByText('៛29,383,250')).toBeVisible()

  await page.goto('/expenses?add')
  const drawer = page.getByRole('dialog')
  await drawer.getByLabel('Amount (KHR)').fill('10020')
  await drawer.getByLabel('Category').selectOption({ index: 1 })
  await drawer.getByLabel('Remark').fill('Riel test')
  await drawer.getByRole('button', { name: /^(Add|Save)/ }).click()
  await expect(drawer.getByText('Enter an amount in steps of 50 riel')).toBeVisible()
  await drawer.getByLabel('Amount (KHR)').fill('10,000')
  await drawer.getByRole('button', { name: /^(Add|Save)/ }).click()
  await expect(drawer.getByText('Expense added: ៛10,000')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('row', { name: /Riel test/ })).toContainText('-៛10,000')
})

test('applies and remembers the other settings', async ({ page }) => {
  await signIn(page, '/settings')
  await page.getByLabel('Date format').selectOption('31/12/2026')
  await page.getByLabel('Week starts on').selectOption('Sunday')
  await page.getByText('Compact tables').click()
  await page.getByRole('switch', { name: 'Weekly summary' }).uncheck()
  await page.getByRole('button', { name: 'Dark' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')

  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.getByLabel('Date format')).toHaveValue('slash')
  await expect(page.getByRole('switch', { name: 'Compact tables' })).toBeChecked()
  await expect(page.getByRole('switch', { name: 'Weekly summary' })).not.toBeChecked()

  await page.goto('/expenses')
  const row = page.getByRole('row').nth(1)
  await expect(row).toContainText('/12/2026')
  await expect(row.locator('small')).toBeHidden()
  await page.getByRole('button', { name: /^From date/ }).click()
  await expect(page.getByRole('dialog', { name: 'Choose from date' })).toContainText('SuMoTuWe')
})

test('opens export and categories', async ({ page }) => {
  await signIn(page, '/settings')
  await page.getByRole('button', { name: 'Export CSV' }).click()
  const dialog = page.getByRole('dialog', { name: 'Export data' })
  await expect(dialog.getByText('35 records will be exported.')).toBeVisible()
  await dialog.getByRole('button', { name: 'Cancel' }).click()
  await page.getByRole('link', { name: 'Manage' }).click()
  await expect(page.getByRole('heading', { name: 'Categories', level: 1 })).toBeVisible()
})
