import type { Page } from '@playwright/test'
import { DEMO, fakeApi } from './fakeApi.js'

export async function signIn(page: Page, path = '/') {
  const api = await fakeApi(page)
  await page.goto(path)
  await page.getByLabel('Email').fill(DEMO.email)
  await page.getByLabel('Password', { exact: true }).fill(DEMO.password)
  await page.getByRole('button', { name: 'Sign in' }).click()
  await page.waitForURL((url) => url.pathname !== '/login')
  return api
}
