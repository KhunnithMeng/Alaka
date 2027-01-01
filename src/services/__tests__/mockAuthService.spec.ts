import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockAuthService as service } from '../mock/authService'

vi.mock('../mock/delay', () => ({ delay: () => Promise.resolve() }))

const demo = { email: 'dara@example.com', password: 'any', remember: false }

describe('mock account changes', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
  })

  it('keeps edits for the session and the next sign-in', async () => {
    await service.signIn(demo)
    await service.updateProfile({ name: ' Dara S ', email: 'NEW@example.com ', phone: ' ' })
    await service.updatePhoto('data:image/jpeg;base64,AA')
    const expected = {
      id: 'user-demo',
      name: 'Dara S',
      email: 'new@example.com',
      avatarUrl: 'data:image/jpeg;base64,AA',
    }
    expect(await service.getCurrentUser()).toEqual(expected)

    await service.signOut()
    await expect(service.signIn(demo)).rejects.toThrow('Incorrect email or password.')
    expect(await service.signIn({ ...demo, email: 'new@example.com' })).toEqual(expected)

    await service.updatePhoto(null)
    expect((await service.getCurrentUser())?.avatarUrl).toBeUndefined()
  })

  it('refuses an email that another account uses', async () => {
    await service.signUp({ name: 'Other', email: 'other@example.com', password: 'long-enough' })
    await expect(
      service.updateProfile({ name: 'Other', email: demo.email, phone: '' }),
    ).rejects.toThrow('already exists')
    await expect(
      service.updateProfile({ name: 'Same email', email: 'other@example.com', phone: '' }),
    ).resolves.toMatchObject({ name: 'Same email' })
  })

  it('deletes only the signed-in account', async () => {
    await service.signUp({ name: 'One', email: 'one@example.com', password: 'long-enough' })
    await service.signUp({ name: 'Two', email: 'two@example.com', password: 'long-enough' })
    await service.deleteAccount()
    expect(await service.getCurrentUser()).toBeNull()
    await expect(service.signIn({ ...demo, email: 'two@example.com' })).rejects.toThrow()
    await expect(service.signIn({ ...demo, email: 'one@example.com' })).resolves.toBeTruthy()
    await service.signOut()
    await expect(service.deleteAccount()).rejects.toThrow('Your session has ended')
  })
})
