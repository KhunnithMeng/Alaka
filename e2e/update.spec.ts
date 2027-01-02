import { expect, test } from '@playwright/test'
import { signIn } from './helpers.js'

const isCategoriesCode = (url: URL) => url.pathname.endsWith('/CategoriesView.vue')

test('an open tab loads the new version after an update', async ({ page }) => {
  await signIn(page)
  // The old files are gone, until the page is loaded again
  await page.route(isCategoriesCode, (route) => route.fulfill({ status: 404 }), { times: 1 })
  await page.getByRole('link', { name: /Categories/ }).click()
  await expect(page.getByRole('heading', { name: 'Categories', level: 1 })).toBeVisible()
  await expect(page).toHaveURL('/categories')
})

test('stays on the page when the server is away', async ({ page }) => {
  await signIn(page)
  await page.route('**', (route) => route.abort())
  await page.getByRole('link', { name: /Categories/ }).click()
  await expect(page.getByText('This page could not be opened.')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible()
})
