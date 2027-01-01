import { test, expect } from '@playwright/test'
import { signIn } from './helpers.js'

const paths = [
  '/',
  '/expenses',
  '/income',
  '/categories',
  '/report',
  '/report?period=today',
  '/report?view=history',
  '/profile',
  '/settings',
]

test('no page scrolls sideways on a small phone', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 30, 12))
  await page.setViewportSize({ width: 360, height: 740 })
  await signIn(page)
  for (const path of paths) {
    await page.goto(path)
    // Wide content only appears once the records have loaded
    await expect(page.locator('main .animate-pulse')).toHaveCount(0)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByText('$7,166.65').first()).toBeAttached()
    const width = await page.evaluate<number>('document.documentElement.scrollWidth')
    expect(width, path).toBe(360)
  }
})

test('skips the navigation with the keyboard', async ({ page }) => {
  await signIn(page, '/settings')
  await expect(page.getByLabel('Currency')).toBeVisible()
  await page.reload()
  await expect(page.getByLabel('Currency')).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused()
  await page.keyboard.press('Enter')
  await page.keyboard.press('Tab')
  await expect(page.getByLabel('Currency')).toBeFocused()
})
