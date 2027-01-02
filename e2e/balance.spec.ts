import { expect, test } from '@playwright/test'
import { DEMO } from './fakeApi.js'
import { signIn } from './helpers.js'

test('shows the typed total, and records change it from there', async ({ page }) => {
  await signIn(page)
  const card = page.getByRole('region', { name: 'Total balance' })
  await expect(card).toContainText('$7,166.65')
  await card.getByRole('button', { name: 'Edit total balance' }).click()

  const dialog = page.getByRole('dialog', { name: 'Total balance' })
  const total = dialog.getByLabel('Money you have now')
  await expect(total).toHaveValue('7166.65')
  await total.fill('lots')
  await dialog.getByRole('button', { name: 'Save balance' }).click()
  await expect(dialog.getByText('Enter an amount, such as')).toBeVisible()
  await total.fill('10,166.65')
  await dialog.getByRole('button', { name: 'Save balance' }).click()
  await expect(dialog).toBeHidden()

  await expect(card).toContainText('$10,166.65')
  // The typed money is not income
  await expect(card).toContainText('$11,845.00')
  await page.reload()
  await expect(card).toContainText('$10,166.65')

  await page.goto('/expenses?add')
  const drawer = page.getByRole('dialog', { name: 'Add expense' })
  await drawer.locator('[name="amount"]').fill('66.65')
  await drawer.getByLabel('Category').selectOption('Food')
  await drawer.getByRole('button', { name: /^(Add|Save)/ }).click()
  await expect(card).toContainText('$10,100.00')
})

test('allows a debt and keeps the form open when saving fails', async ({ page }) => {
  await signIn(page)
  const card = page.getByRole('region', { name: 'Total balance' })
  await card.getByRole('button', { name: 'Edit total balance' }).click()
  const dialog = page.getByRole('dialog', { name: 'Total balance' })
  await dialog.getByLabel('Money you have now').fill('-50')

  const isSettings = (url: URL) => url.pathname === '/api/settings'
  await page.route(isSettings, (route) => route.abort())
  await dialog.getByRole('button', { name: 'Save balance' }).click()
  await expect(dialog.getByText('Could not reach the server.')).toBeVisible()
  await expect(dialog.getByLabel('Money you have now')).toHaveValue('-50')
  await page.unroute(isSettings)
  await dialog.getByRole('button', { name: 'Save balance' }).click()
  await expect(card).toContainText('-$50.00')
})

test('opens from the small card, and leaves no amount behind after signing out', async ({
  page,
}) => {
  await page.setViewportSize({ width: 900, height: 800 })
  await signIn(page)
  await page.getByRole('button', { name: 'Edit total balance' }).click()
  const dialog = page.getByRole('dialog', { name: 'Total balance' })
  await dialog.getByLabel('Money you have now').fill('10166.65')
  await dialog.getByRole('button', { name: 'Save balance' }).click()
  await expect(page.getByText('$10.2K')).toBeVisible()
  const stored = () => page.evaluate(() => localStorage.getItem('alaka-settings') ?? '')
  await expect.poll(stored).toContain('300000')

  await page.getByRole('button', { name: DEMO.name }).click()
  await page.getByRole('button', { name: 'Sign out' }).click()
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible()
  expect(await stored()).not.toContain('300000')
})
