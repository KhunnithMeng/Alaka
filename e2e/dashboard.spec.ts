import { test, expect } from '@playwright/test'
import { signIn } from './helpers.js'

// The sample records end in December 2026
test.beforeEach(({ page }) => page.clock.setFixedTime(new Date(2026, 11, 30, 12)))

test('shows the month and changes it with the picker', async ({ page }) => {
  await signIn(page, '/')
  const main = page.getByRole('main')
  const card = (title: string) =>
    main.locator('section').filter({ has: page.getByRole('heading', { name: title }) })
  await expect(card('Total Income')).toContainText('$1,995.00')
  await expect(card('Total Income')).toContainText('+33.0%')
  await expect(card('Total Expenses')).toContainText('$858.35')
  await expect(card('Total Expenses')).toContainText('+90.7%')
  await expect(main.getByText('57% of income saved')).toBeVisible()

  const picker = page.getByRole('button', { name: /^Month:/ })
  await picker.click()
  await expect(page.getByRole('button', { name: 'Next year' })).toBeDisabled()
  await page.keyboard.press('ArrowLeft')
  await page.keyboard.press('Enter')
  await expect(picker).toHaveText('Nov 2026')
  await expect(picker).toBeFocused()
  await expect(main.getByText('Left in November 2026')).toBeVisible()

  await page.reload()
  await expect(picker).toHaveText('Nov 2026')
  await page.goto('/?month=2030-01')
  await expect(picker).toHaveText('Dec 2026')
})

test('opens the add panel from the quick buttons', async ({ page }) => {
  await signIn(page, '/')
  await page.getByRole('link', { name: 'Add income' }).click()
  await expect(page.getByRole('dialog', { name: 'Add income' })).toBeVisible()
  await page.keyboard.press('Escape')
  await page.goBack()
  await page.getByRole('link', { name: 'Add expense' }).click()
  await expect(page.getByRole('dialog', { name: 'Add expense' })).toBeVisible()
})

test('charts cash flow and spending for the month', async ({ page }) => {
  await signIn(page, '/')
  const table = page.getByRole('table', { name: 'Income and expenses by month' })
  await expect(table.getByRole('row')).toHaveCount(7)
  await expect(table.getByRole('row').last()).toContainText('December 2026')
  await page.getByLabel('Chart range').selectOption('3 months')
  await expect(table.getByRole('row')).toHaveCount(4)

  const lastMonth = page.locator('[data-month]').last()
  await expect(lastMonth.getByText('December 2026')).toBeHidden()
  await lastMonth.hover()
  await expect(lastMonth.getByText('December 2026')).toBeVisible()

  const spending = page.getByRole('list', { name: 'Spending by category' })
  await expect(spending.getByRole('listitem').first()).toContainText('Housing')
  await expect(spending.getByRole('listitem').first()).toContainText('52.4%')

  await page.goto('/?month=2026-01')
  await expect(page.getByText('No spending in this month.')).toBeVisible()
})

test('lists the highest and the latest records of the month', async ({ page }) => {
  await signIn(page, '/')
  const expenses = page.getByRole('table', { name: 'Top 10 Expenses' })
  await expect(expenses.getByRole('row')).toHaveCount(11)
  await expect(expenses.getByRole('row').nth(1)).toContainText('-$450.00')

  await page.getByRole('button', { name: 'Income', exact: true }).click()
  const income = page.getByRole('table', { name: 'Top 10 Income' })
  await expect(income.getByRole('row').nth(1)).toContainText('+$')
  await expect(expenses).toBeHidden()

  const recent = page.getByRole('list', { name: 'Recent transactions' }).getByRole('listitem')
  await expect(recent).toHaveCount(8)
  await expect(recent.first()).toContainText('30 Dec 2026')
  await page.getByRole('link', { name: 'View all' }).click()
  await expect(page.getByRole('heading', { name: 'Expenses', level: 1 })).toBeVisible()
})
