/// <reference lib="dom" />
import { devices, expect, test, type Page } from '@playwright/test'
import { fakeApi } from './fakeApi.js'
import { signIn } from './helpers.js'

const { viewport, userAgent, deviceScaleFactor, isMobile, hasTouch } = devices['iPhone SE']
test.use({ viewport, userAgent, deviceScaleFactor, isMobile, hasTouch })

const FIELDS =
  'input:not([type=checkbox], [type=radio], [type=range], [type=file]), select, textarea'

/** iPhones zoom into a field when its text is smaller than 16px. */
async function expectNoZoom(page: Page) {
  await expect(page.locator(FIELDS).first()).toBeVisible()
  const small = await page.locator(FIELDS).evaluateAll((fields) =>
    fields
      .filter((field) => parseFloat(getComputedStyle(field).fontSize) < 16)
      .map((field) => field.outerHTML.slice(0, 120)),
  )
  expect(small).toEqual([])
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
}

for (const path of ['/login', '/signup']) {
  test(`does not zoom into fields on ${path}`, async ({ page }) => {
    await fakeApi(page)
    await page.goto(path)
    await expectNoZoom(page)
  })
}

for (const path of ['/expenses', '/expenses?add', '/income?add', '/profile', '/settings']) {
  test(`does not zoom into fields on ${path}`, async ({ page }) => {
    await signIn(page, path)
    await expectNoZoom(page)
  })
}
