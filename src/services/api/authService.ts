import type { User } from '@/types'
import { ServiceError, type AuthService } from '../types'
import { request } from './client'

/** The API sends null for what is not set. */
type ApiUser = Omit<User, 'phone' | 'avatarUrl'> & {
  phone: string | null
  avatarUrl: string | null
}

const toUser = ({ phone, avatarUrl, ...user }: ApiUser): User => ({
  ...user,
  phone: phone ?? undefined,
  avatarUrl: avatarUrl ?? undefined,
})

/** 401 means that nobody is signed in, which is an answer here and not a failure. */
function whenSignedOut<T>(value: T) {
  return (error: unknown) => {
    if (error instanceof ServiceError && error.status === 401) return value
    throw error
  }
}

function savePhoto(photo: Blob | null) {
  if (!photo) return request<ApiUser>('DELETE', '/user/photo')
  const form = new FormData()
  form.append('photo', photo, 'photo.jpg')
  return request<ApiUser>('POST', '/user/photo', form)
}

export const apiAuthService: AuthService = {
  getCurrentUser: () => request<ApiUser>('GET', '/user').then(toUser).catch(whenSignedOut(null)),
  signIn: (payload) => request<ApiUser>('POST', '/auth/login', payload).then(toUser),
  signUp: (payload) => request<ApiUser>('POST', '/auth/register', payload).then(toUser),
  signOut: () => request('POST', '/auth/logout').catch(whenSignedOut(undefined)),
  updateProfile: (input) => request<ApiUser>('PUT', '/user', input).then(toUser),
  updatePhoto: (photo) => savePhoto(photo).then(toUser),
  changePassword: (change) => request('PUT', '/user/password', change),
  deleteAccount: (currentPassword) => request('DELETE', '/user', { currentPassword }),
}
