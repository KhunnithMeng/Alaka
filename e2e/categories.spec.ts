import { test, expect } from '@playwright/test'
import { signIn } from './helpers.js'

test('shows expense and income categories with their totals', async ({ page }) => {
  await signIn(page, '/categories')
  const housing = page.getByRole('listitem').filter({ hasText: 'Housing' })
  await expect(housing).toContainText('6 records')
  await expect(housing).toContainText('$2,700.00')
  await expect(housing).toContainText('58% of all expenses')
  await expect(page.getByText('Showing 1 to 6 of 6 categories')).toBeVisible()

  await page.getByRole('button', { name: /^Income/ }).click()
  await expect(page.getByRole('listitem').filter({ hasText: 'Salary' })).toContainText(
    '96% of all income',
  )
  await expect(housing).toBeHidden()

  // The selected tab survives a reload
  await page.reload()
  await expect(page.getByRole('button', { name: /^Income/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
})
