import { test, expect } from '@playwright/test'
import { signIn } from './helpers.js'

test('adds, edits and deletes an expense', async ({ page }) => {
  await signIn(page, '/expenses')
  const drawer = page.getByRole('dialog', { name: /(Add|Edit) expense/ })
  const addButton = page.getByRole('button', { name: 'Add Expense' })

  await addButton.click()
  await drawer.getByRole('button', { name: 'Save expense' }).click()
  await expect(drawer.getByText('Enter an amount.')).toBeVisible()
  await expect(drawer.getByText('Choose a category.')).toBeVisible()

  await drawer.getByLabel('Amount (USD)').fill('12.34')
  await drawer.getByLabel('Category').selectOption('Food')
  await drawer.getByLabel('Remark').fill('E2E <b>lunch</b>')
  await drawer.getByRole('button', { name: 'Save expense' }).click()
  await expect(drawer.getByText('Expense added: $12.34')).toBeVisible()

  // The panel stays open and is ready for the next record
  await expect(drawer.getByLabel('Amount (USD)')).toBeFocused()
  await expect(drawer.getByLabel('Amount (USD)')).toHaveValue('')
  await expect(drawer.getByText('Enter an amount.')).toBeHidden()
  await drawer.getByLabel('Amount (USD)').fill('5')
  await drawer.getByLabel('Category').selectOption('Transport')
  await drawer.getByLabel('Remark').fill('E2E bus')
  await page.keyboard.press('Tab')
  await drawer.getByRole('button', { name: 'Save expense' }).click()
  await expect(drawer.getByText('Expense added: $5.00')).toBeVisible()
  await drawer.locator('form').getByRole('button', { name: 'Close' }).click()
  await expect(drawer).toBeHidden()
  await expect(addButton).toBeFocused()
  await expect(page.getByRole('row', { name: /E2E bus/ })).toContainText('-$5.00')

  const row = page.getByRole('row', { name: /E2E <b>lunch<\/b>/ })
  await expect(row).toContainText('-$12.34')
  await expect(page.getByText('$7,149.31')).toBeVisible()

  await row.getByRole('button', { name: /^Edit/ }).click()
  await expect(drawer.getByLabel('Amount (USD)')).toHaveValue('12.34')
  await drawer.getByLabel('Amount (USD)').fill('20')
  await drawer.getByRole('button', { name: 'Save changes' }).click()
  await expect(drawer.getByText('Changes saved')).toBeVisible()

  // Going back to the first amount must save it again
  await drawer.getByLabel('Amount (USD)').fill('12.34')
  await drawer.getByRole('button', { name: 'Save changes' }).click()
  await expect(drawer.getByText('Changes saved')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(drawer).toBeHidden()
  await expect(row).toContainText('-$12.34')

  await row.getByRole('button', { name: /^Delete/ }).click()
  const confirm = page.getByRole('alertdialog')
  await expect(confirm.getByRole('button', { name: 'Cancel' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(row).toBeVisible()
  await row.getByRole('button', { name: /^Delete/ }).click()
  await confirm.getByRole('button', { name: 'Delete' }).click()
  await expect(row).toBeHidden()
  await expect(page.getByText('$7,161.65')).toBeVisible()
})

test('shows that a record is being saved', async ({ page }) => {
  await signIn(page, '/expenses?add')
  const drawer = page.getByRole('dialog', { name: 'Add expense' })
  await drawer.getByLabel('Amount (USD)').fill('3')
  await drawer.getByLabel('Category').selectOption('Food')
  // Holds the answer until the loading state was checked
  let release = () => {}
  const held = new Promise<void>((resolve) => (release = resolve))
  await page.route(
    (url) => url.pathname === '/api/transactions',
    async (route) => {
      await held
      await route.fallback()
    },
  )
  await drawer.getByRole('button', { name: 'Save expense' }).click()
  const save = drawer.getByRole('button', { name: 'Save expense' })
  await expect(save).toBeDisabled()
  await expect(save).toHaveAttribute('aria-busy', 'true')
  await expect(drawer.getByLabel('Amount (USD)')).toBeDisabled()
  await expect(page.locator('table')).toHaveAttribute('aria-busy', 'true')

  release()
  await expect(drawer.getByText('Expense added: $3.00')).toBeVisible()
  await expect(page.locator('table')).toHaveAttribute('aria-busy', 'false')
})

test('filters, sorts and pages the table', async ({ page }) => {
  await signIn(page, '/expenses')
  const summary = page.getByText(/Showing \d/)
  await expect(summary).toContainText('1 to 5 of 23 records')

  await page.getByRole('button', { name: 'Page 5' }).click()
  await expect(summary).toContainText('21 to 23 of 23 records')

  await page.getByRole('button', { name: 'Amount', exact: true }).click()
  await expect(summary).toContainText('1 to 5 of 23 records')
  await expect(page.getByRole('row').nth(1)).toContainText('-$900.00')

  await page.getByLabel('Category').selectOption('Housing')
  await expect(summary).toContainText('of 6 records, total $2,700.00')
  await page.getByRole('button', { name: 'More filters' }).click()
  await page.getByLabel('Amount (exact)').fill('1')
  await expect(page.getByText('No records match these filters.')).toBeVisible()
  await page.getByRole('button', { name: 'Remove Amount filter' }).click()
  await expect(summary).toContainText('of 6 records')
  await page.getByRole('button', { name: 'Clear' }).click()
  await expect(summary).toContainText('of 23 records')

  // Filters belong to one page only
  await page.getByLabel('Category').selectOption('Food')
  await page.getByRole('link', { name: /Income/ }).click()
  await expect(summary).toContainText('of 12 records')
})

test('picks a date with the keyboard', async ({ page }) => {
  await signIn(page, '/expenses?add')
  const drawer = page.getByRole('dialog', { name: 'Add expense' })
  const date = drawer.getByRole('button', { name: /^Date:/ })
  const before = await date.textContent()

  await date.click()
  await page.keyboard.press('ArrowLeft')
  await page.keyboard.press('Escape')
  await expect(drawer).toBeVisible()
  await expect(date).toBeFocused()
  await expect(date).toHaveText(before!)

  await page.keyboard.press('Enter')
  await page.keyboard.press('ArrowLeft')
  await page.keyboard.press('Enter')
  await expect(date).not.toHaveText(before!)
  await page.keyboard.press('Escape')
  await expect(drawer).toBeHidden()
})
