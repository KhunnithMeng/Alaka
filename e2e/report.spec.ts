import { test, expect } from '@playwright/test'
import { signIn } from './helpers.js'

// The sample records end in December 2026
test.beforeEach(({ page }) => page.clock.setFixedTime(new Date(2026, 11, 30, 12)))

test('compares a period with the one before', async ({ page }) => {
  await signIn(page, '/report')
  const stat = (name: string) =>
    page.locator('section').filter({ has: page.getByRole('heading', { name, exact: true }) })

  await expect(
    page.getByText('1 Dec 2026 to 30 Dec 2026, compared with 1 Nov 2026 to 30 Nov 2026.'),
  ).toBeVisible()
  await expect(stat('Income')).toContainText('$1,995.00')
  await expect(stat('Expenses')).toContainText('+90.7%')
  await expect(stat('Net savings')).toContainText('$1,136.65')
  await expect(stat('Net savings')).toContainText('+8.3%')
  await expect(stat('Average daily spending')).toContainText('$28.61')

  await page.getByRole('button', { name: 'This year' }).click()
  await expect(page.getByText(/compared with 1 Jan 2025 to 30 Dec 2025/)).toBeVisible()
  await page.reload()
  await expect(page.getByRole('button', { name: 'This year' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )

  await page.getByRole('button', { name: 'Custom' }).click()
  await page.getByRole('button', { name: /^From date/ }).click()
  await page.getByRole('button', { name: '15 Oct 2026' }).click()
  await expect(page.getByText(/^15 Oct 2026 to 30 Dec 2026/)).toBeVisible()
})

test('shows a single day', async ({ page }) => {
  await signIn(page, '/report')
  await page.getByRole('button', { name: 'Today', exact: true }).click()
  await expect(page.getByText('Daily summary for 30 Dec 2026.')).toBeVisible()
  await expect(page.getByText('$59.50')).toBeVisible()
  await expect(page.getByRole('row')).toHaveCount(4)

  await page.getByRole('button', { name: /^Day/ }).click()
  await page.getByRole('button', { name: '29 Dec 2026' }).click()
  await expect(page.getByText('Saved this day')).toBeVisible()
  await expect(page.getByText('No transactions on this day.')).toBeVisible()
})

test('explains the period with a chart, highlights and tables', async ({ page }) => {
  await signIn(page, '/report')
  const chart = page.getByRole('table', { name: 'Income and expenses by month' })
  await expect(chart.getByRole('row').last()).toContainText(
    'December 2026$1,995.00$858.35$1,136.65',
  )

  const highlights = page.getByRole('list', { name: 'Highlights' })
  await expect(highlights).toContainText(
    'Housing is your largest expense at $450.00, 52% of spending.',
  )
  await expect(highlights).toContainText('You kept $1,136.65, 57% of your income.')

  const categories = page.getByRole('table', { name: 'Spending by category' })
  await expect(categories.getByRole('row').nth(1)).toContainText('No change')
  await expect(categories.getByRole('row').nth(2)).toContainText('+$154.00')
  const sources = page.getByRole('list', { name: 'Income sources' })
  await expect(sources.getByRole('listitem').first()).toContainText('Salary')

  await page.goto('/report?period=custom&from=2024-06-01')
  await expect(page.getByText('Last 12 months')).toBeVisible()
  await expect(chart.getByRole('row')).toHaveCount(13)

  await page.goto('/report?period=custom&from=2026-04-01&to=2026-04-30')
  await expect(page.getByText('No spending in this period.')).toBeVisible()
  await expect(page.getByText('No income in this period.')).toBeVisible()
  await expect(page.getByText('No activity in this period.')).toBeVisible()
})

test('shows every year and opens its months', async ({ page }) => {
  await signIn(page, '/report?period=year')
  await page.getByRole('button', { name: 'Yearly history' }).click()
  const table = page.getByRole('table', { name: 'Yearly history' })
  await expect(page.getByText('All-time income')).toBeVisible()
  await expect(table.getByRole('row')).toHaveCount(4)
  await expect(table.getByRole('row', { name: /2024/ })).toContainText('-$250.00 deficit')
  await expect(table.getByRole('row', { name: /2024/ })).toContainText('-23%')

  const year = table.getByRole('button', { name: '2026' })
  await year.click()
  await expect(year).toHaveAttribute('aria-expanded', 'true')
  await expect(table.getByRole('row')).toHaveCount(16)
  await expect(table.getByRole('row', { name: /December/ })).toContainText('+$1,136.65 saved')
  await year.click()
  await expect(table.getByRole('row')).toHaveCount(4)

  await page.reload()
  await expect(table).toBeVisible()
  await page.getByRole('button', { name: 'Overview' }).click()
  await expect(page.getByRole('button', { name: 'This year' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
})
