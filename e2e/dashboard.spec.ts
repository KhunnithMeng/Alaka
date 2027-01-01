import { test, expect } from '@playwright/test'
import { signIn } from './helpers.js'

// The sample records end in December 2026
test.beforeEach(({ page }) => page.clock.setFixedTime(new Date(2026, 11, 30, 12)))

test('shows the month and changes it with the picker', async ({ page }) => {
  await signIn(page, '/')
  const main = page.getByRole('main')
  await expect(main.getByText('$1,995.00')).toBeVisible()
  await expect(main.getByText('+33.0%')).toBeVisible()
  await expect(main.getByText('$858.35')).toBeVisible()
  await expect(main.getByText('+90.7%')).toBeVisible()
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
