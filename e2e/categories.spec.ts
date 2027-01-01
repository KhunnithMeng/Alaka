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

test('adds a category, edits it and uses it for an expense', async ({ page }) => {
  await signIn(page, '/categories')
  const drawer = page.getByRole('dialog', { name: /(Add|Edit) category/ })
  const save = drawer.getByRole('button', { name: 'Save category' })
  const card = (name: string) => page.getByRole('listitem').filter({ hasText: name })

  await page.getByRole('button', { name: 'Add category' }).click()
  await drawer.getByLabel('Name').fill(' housing ')
  await save.click()
  await expect(drawer.getByText('A category with this name already exists.')).toBeVisible()

  await drawer.getByLabel('Name').fill('Trips')
  await drawer.getByLabel('Description').fill('Flights and hotels')
  await expect(drawer.getByText('Flights and hotels').first()).toBeVisible()
  await drawer.getByRole('button', { name: 'More icons' }).click()
  await drawer.getByRole('radio', { name: 'Travel' }).check({ force: true })
  await drawer.getByRole('button', { name: 'Show fewer icons' }).click()
  await expect(drawer.getByRole('radio', { name: 'Travel' })).toBeChecked()
  await drawer.getByRole('radio', { name: 'Sky' }).check({ force: true })
  await expect(drawer.getByLabel('Custom color')).toHaveValue('195')
  await save.click()
  await expect(drawer).toBeHidden()
  await expect(card('Trips')).toContainText('0 records')

  await page.getByRole('button', { name: 'Edit Trips' }).click()
  await expect(drawer.getByLabel('Description')).toHaveValue('Flights and hotels')
  await drawer.getByLabel('Name').fill('Holidays')
  await save.click()
  await expect(drawer).toBeHidden()
  await expect(card('Holidays')).toBeVisible()
  await expect(card('Trips')).toBeHidden()

  await page.getByRole('link', { name: /Expenses/ }).click()
  await page.getByRole('button', { name: 'Add Expense' }).click()
  await page.getByRole('dialog').getByLabel('Category').selectOption('Holidays')
})

test('pages the cards once there are more than eight', async ({ page }) => {
  await signIn(page, '/categories')
  const drawer = page.getByRole('dialog', { name: 'Add category' })
  for (const name of ['One', 'Two', 'Three']) {
    await page.getByRole('button', { name: 'Add category' }).click()
    await drawer.getByLabel('Name').fill(name)
    await drawer.getByRole('button', { name: 'Save category' }).click()
    await expect(drawer).toBeHidden()
  }
  await expect(page.getByText('Showing 9 to 9 of 9 categories')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Next page' })).toBeDisabled()
  await page.getByRole('button', { name: 'Previous page' }).click()
  await expect(page.getByText('Showing 1 to 8 of 9 categories')).toBeVisible()
})

test('moves records to another category before deleting', async ({ page }) => {
  await signIn(page, '/categories')
  const drawer = page.getByRole('dialog', { name: 'Delete Housing?' })
  const list = page.getByRole('list', { name: 'Categories' })
  const card = (name: string) => list.getByRole('listitem').filter({ hasText: name })

  await page.getByRole('button', { name: 'Delete Housing' }).click()
  await expect(drawer.getByText('6 records use this category.')).toBeVisible()
  await drawer.getByRole('button', { name: 'Cancel' }).click()
  await expect(card('Housing')).toBeVisible()

  await page.getByRole('button', { name: 'Delete Housing' }).click()
  await drawer.getByRole('button', { name: 'Delete category' }).click()
  await expect(drawer.getByText('Choose where to move the records.')).toBeVisible()
  await drawer.getByLabel('Move records to').selectOption('Utilities')
  await drawer.getByRole('button', { name: 'Delete category' }).click()
  await expect(page.getByText('Category deleted')).toBeVisible()
  await expect(card('Housing')).toBeHidden()
  await expect(card('Utilities')).toContainText('7 records')
  await expect(card('Utilities')).toContainText('$2,765.20')
  await expect(list).toBeFocused()
  await expect(page.getByText('$7,166.65')).toBeVisible()
})

test('does not delete the last category of a type', async ({ page }) => {
  await signIn(page, '/categories?type=income')
  for (const name of ['Freelance', 'Investment', 'Gift']) {
    await page.getByRole('button', { name: `Delete ${name}` }).click()
    const drawer = page.getByRole('dialog', { name: `Delete ${name}?` })
    await drawer.getByLabel('Move records to').selectOption('Salary')
    await drawer.getByRole('button', { name: 'Delete category' }).click()
    await expect(page.getByText('Category deleted')).toBeVisible()
    await expect(page.getByText('Category deleted')).toBeHidden()
  }
  await page.getByRole('button', { name: 'Delete Salary' }).click()
  const blocked = page.getByRole('dialog', { name: 'Cannot delete' })
  await expect(blocked.getByText('Keep at least one category.')).toBeVisible()
  await blocked.getByRole('button', { name: 'OK' }).click()
  await expect(blocked).toBeHidden()
})
