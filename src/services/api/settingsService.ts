import type { Settings } from '@/types'
import type { SettingsService } from '../types'
import { request } from './client'

export const apiSettingsService: SettingsService = {
  getSettings: () => request<Settings>('GET', '/settings'),
  updateSettings: (changes) => request<Settings>('PATCH', '/settings', changes),
}
