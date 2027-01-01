import type { Page } from '@playwright/test'

export async function signIn(page: Page, path = '/') {
  await page.goto(path)
  await page.getByLabel('Email').fill('dara@example.com')
  await page.getByLabel('Password', { exact: true }).fill('any-password')
  await page.getByRole('button', { name: 'Sign in' }).click()
  await page.waitForURL((url) => url.pathname !== '/login')
}
