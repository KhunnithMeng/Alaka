import { test, expect } from '@playwright/test'
import { DEMO, fakeApi } from './fakeApi.js'
import { signIn } from './helpers.js'

test('signs in, returns to the requested page and signs out', async ({ page }) => {
  await fakeApi(page)
  await page.goto('/expenses')
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible()

  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByText('Enter your email.')).toBeVisible()
  await expect(page.getByLabel('Email')).toBeFocused()

  await page.getByLabel('Email').fill(DEMO.email)
  const password = page.getByLabel('Password', { exact: true })
  await password.fill('wrong')
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByText('Incorrect email or password.')).toBeVisible()

  await password.fill(DEMO.password)
  await page.getByRole('button', { name: 'Sign in' }).click()

  await expect(page.getByRole('heading', { name: 'Expenses', exact: true })).toBeVisible()
  await expect(page.getByText('$7,166.65')).toBeVisible()

  await page.reload()
  await page.getByRole('button', { name: 'Sok Dara' }).click()
  await page.getByRole('button', { name: 'Sign out' }).click()
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible()
  await page.goto('/expenses')
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible()
})

test('shows the sign-in form at the site root', async ({ page }) => {
  await fakeApi(page)
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible()
  await expect(page.getByLabel('Email')).toBeVisible()
})

test('creates an account', async ({ page }) => {
  await fakeApi(page)
  await page.goto('/signup')
  await page.getByLabel('Full name').fill('Test Person')
  await page.getByLabel('Email').fill('test@example.com')
  await page.getByLabel('Password', { exact: true }).fill('long-enough')
  await page.getByLabel('Confirm password').fill('different')
  await page.getByRole('checkbox', { name: /I agree/ }).check()
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByText('Passwords do not match.')).toBeVisible()

  await page.getByLabel('Confirm password').fill('long-enough')
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Test Person' })).toBeVisible()
})

test('explains when the email already has an account', async ({ page }) => {
  await fakeApi(page)
  await page.goto('/signup')
  await page.getByLabel('Full name').fill('Second Person')
  await page.getByLabel('Email').fill(DEMO.email)
  await page.getByLabel('Password', { exact: true }).fill('long-enough')
  await page.getByLabel('Confirm password').fill('long-enough')
  await page.getByRole('checkbox', { name: /I agree/ }).check()
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByText('An account with this email already exists.')).toBeVisible()
})

test('explains how to reset a forgotten password', async ({ page }) => {
  await fakeApi(page)
  await page.goto('/login')
  const command = page.getByText('alaka:reset-password')
  await expect(command).toBeHidden()
  await page.getByRole('button', { name: 'Forgot password?' }).click()
  await expect(command).toBeVisible()
})

test('asks to sign in again when the session has ended', async ({ page }) => {
  const api = await signIn(page, '/expenses?add')
  const drawer = page.getByRole('dialog', { name: 'Add expense' })
  await drawer.getByLabel('Amount (USD)').fill('3')
  await drawer.getByLabel('Category').selectOption('Food')
  api.endSession()
  await drawer.getByRole('button', { name: 'Save expense' }).click()
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible()
  await expect(page.getByText('Your session has ended. Please sign in again.')).toBeVisible()

  await page.getByLabel('Email').fill(DEMO.email)
  await page.getByLabel('Password', { exact: true }).fill(DEMO.password)
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(drawer).toBeVisible()
})

test('says when the server cannot be reached', async ({ page }) => {
  const isApi = (url: URL) => /^\/(api|sanctum)\//.test(url.pathname)
  await page.route(isApi, (route) => route.abort())
  await page.goto('/expenses')
  await page.getByLabel('Email').fill(DEMO.email)
  await page.getByLabel('Password', { exact: true }).fill(DEMO.password)
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByText('Could not reach the server.')).toBeVisible()
})
