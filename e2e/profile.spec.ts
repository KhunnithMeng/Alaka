import { test, expect } from '@playwright/test'
import { DEMO } from './fakeApi.js'
import { signIn } from './helpers.js'

const PNG =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='

test('edits personal information', async ({ page }) => {
  await signIn(page, '/profile')
  const form = page.getByRole('form', { name: 'Personal information' })
  await form.getByLabel('Full name').fill('')
  await form.getByLabel('Phone').fill('abc')
  await form.getByRole('button', { name: 'Save changes' }).click()
  await expect(form.getByText('Enter your name.')).toBeVisible()
  await expect(form.getByText('Enter a valid phone number.')).toBeVisible()
  await expect(form.getByLabel('Full name')).toBeFocused()

  await form.getByLabel('Full name').fill('Dara Sok')
  await form.getByLabel('Phone').fill('+855 12 345 678')
  await form.getByRole('button', { name: 'Save changes' }).click()
  await expect(page.getByText('Changes saved')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Dara Sok' })).toBeVisible()

  await page.reload()
  await expect(page.getByRole('heading', { name: 'Dara Sok' })).toBeVisible()
  await expect(form.getByLabel('Phone')).toHaveValue('+855 12 345 678')
})

test('asks for the password only when the email changes', async ({ page }) => {
  await signIn(page, '/profile')
  const form = page.getByRole('form', { name: 'Personal information' })
  const password = form.getByLabel('Current password')
  await expect(password).toBeHidden()
  await form.getByLabel('Email').fill('Dara@Example.com')
  await expect(password).toBeHidden()

  await form.getByLabel('Email').fill('new@example.com')
  await form.getByRole('button', { name: 'Save changes' }).click()
  await expect(form.getByText('Enter your current password.')).toBeVisible()
  await password.fill('wrong')
  await form.getByRole('button', { name: 'Save changes' }).click()
  await expect(form.getByText('Your current password is incorrect.')).toBeVisible()
  await password.fill(DEMO.password)
  await form.getByRole('button', { name: 'Save changes' }).click()
  await expect(page.getByText('Changes saved')).toBeVisible()
  await expect(password).toBeHidden()
  await page.reload()
  await expect(form.getByLabel('Email')).toHaveValue('new@example.com')
})

test('changes and removes the photo', async ({ page }) => {
  await signIn(page, '/profile')
  const photos = page.locator('img[src^="data:image/jpeg"]')
  const choose = (name: string, mimeType: string, buffer: Buffer) =>
    page.getByLabel('Photo', { exact: true }).setInputFiles({ name, mimeType, buffer })

  await choose('notes.png', 'image/png', Buffer.from('not an image'))
  await expect(page.getByText('Could not open this image.')).toBeVisible()
  await expect(photos).toHaveCount(0)

  await choose('me.png', 'image/png', Buffer.from(PNG, 'base64'))
  await expect(page.getByText('Photo updated')).toBeVisible()
  // On the page and in the top bar
  await expect(photos).toHaveCount(2)
  await page.reload()
  await expect(photos).toHaveCount(2)

  await page.getByRole('button', { name: 'Remove photo' }).click()
  await expect(photos).toHaveCount(0)
})

test('changes the password', async ({ page }) => {
  await signIn(page, '/profile')
  const form = page.getByRole('form', { name: 'Password' })
  const current = form.getByLabel('Current password')
  await current.fill('wrong')
  await form.getByLabel('New password', { exact: true }).fill('long-enough')
  await form.getByLabel('Confirm new password').fill('different')
  await form.getByRole('button', { name: 'Update password' }).click()
  await expect(form.getByText('Passwords do not match.')).toBeVisible()

  await form.getByLabel('Confirm new password').fill('long-enough')
  await form.getByRole('button', { name: 'Update password' }).click()
  await expect(form.getByText('Your current password is incorrect.')).toBeVisible()
  await current.fill(DEMO.password)
  await form.getByRole('button', { name: 'Update password' }).click()
  await expect(page.getByText('Password updated')).toBeVisible()
  await expect(current).toHaveValue('')
  await expect(form.getByText('Enter your current password.')).toBeHidden()
})

test('deletes the account with the password', async ({ page }) => {
  await signIn(page, '/profile')
  const dialog = page.getByRole('dialog', { name: 'Delete your account?' })
  await page.getByRole('button', { name: 'Delete account' }).click()
  await dialog.getByRole('button', { name: 'Cancel' }).click()
  await expect(dialog).toBeHidden()
  await expect(page).toHaveURL(/\/profile$/)

  await page.getByRole('button', { name: 'Delete account' }).click()
  await dialog.getByLabel('Current password').fill('wrong')
  await dialog.getByRole('button', { name: 'Delete account' }).click()
  await expect(dialog.getByText('Your current password is incorrect.')).toBeVisible()
  await dialog.getByLabel('Current password').fill(DEMO.password)
  await dialog.getByRole('button', { name: 'Delete account' }).click()
  await expect(page.getByText('Account deleted')).toBeVisible()
  await expect(page).toHaveURL(/\/login$/)
  await page.goto('/profile')
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible()
})
