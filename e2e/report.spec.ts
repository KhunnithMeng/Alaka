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
