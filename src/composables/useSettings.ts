import { reactive, watch, watchEffect } from 'vue'
import type { Settings } from '@/types'
import { readJson, writeJson } from '@/utils/storage'

const STORAGE_KEY = 'alaka-settings'

const choices: { [Key in keyof Settings]: readonly Settings[Key][] } = {
  currency: ['USD', 'KHR'],
  dateFormat: ['medium', 'slash', 'iso'],
  weekStart: ['monday', 'sunday'],
  compactTables: [false, true],
  dailyReminder: [false, true],
  weeklySummary: [true, false],
  securityAlerts: [true, false],
}

/** Keeps the valid parts of saved settings. The first choice is the default. */
export function parseSettings(saved: unknown) {
  const source = (saved && typeof saved === 'object' ? saved : {}) as Record<string, unknown>
  return Object.fromEntries(
    Object.entries(choices).map(([key, values]) => {
      const known: readonly unknown[] = values
      return [key, known.includes(source[key]) ? source[key] : known[0]]
    }),
  ) as unknown as Settings
}

const settings = reactive(parseSettings(null))

/** Call once at startup, before mounting. Changes are saved on this device. */
export function initSettings() {
  Object.assign(settings, parseSettings(readJson(localStorage, STORAGE_KEY)))
  watch(settings, () => writeJson(localStorage, STORAGE_KEY, settings))
  watchEffect(() =>
    document.documentElement.toggleAttribute('data-compact', settings.compactTables),
  )
}

/** App-wide settings. Change a value to save it. The theme is in useTheme. */
export const useSettings = () => settings
