import { computed, reactive, watch, watchEffect } from 'vue'
import { ServiceError, settingsService } from '@/services'
import type { Settings } from '@/types'
import { readJson, writeJson } from '@/utils/storage'
import { useToast } from './useToast'

const STORAGE_KEY = 'alaka-settings'

/** Settings with a few fixed values, shown on the settings page */
type Choices = Omit<Settings, 'startingBalanceCents'>

const choices: { [Key in keyof Choices]: readonly Choices[Key][] } = {
  currency: ['USD', 'KHR'],
  dateFormat: ['medium', 'slash', 'iso'],
  weekStart: ['monday', 'sunday'],
  theme: ['light', 'dark', 'system'],
  compactTables: [false, true],
  dailyReminder: [false, true],
  weeklySummary: [true, false],
  securityAlerts: [true, false],
}

/** Keeps the valid parts of saved settings. The first choice is the default. */
export function parseSettings(saved: unknown) {
  const source = (saved && typeof saved === 'object' ? saved : {}) as Record<string, unknown>
  const chosen = Object.fromEntries(
    Object.entries(choices).map(([key, values]) => {
      const known: readonly unknown[] = values
      return [key, known.includes(source[key]) ? source[key] : known[0]]
    }),
  ) as unknown as Choices
  const cents = source.startingBalanceCents
  return { ...chosen, startingBalanceCents: Number.isSafeInteger(cents) ? (cents as number) : 0 }
}

/** What the server has */
let saved = parseSettings(null)
/** Changes that were not sent yet */
let pending: Partial<Settings> = {}
let isSaving = false

/** What the app shows: changes count at once, before the server has answered */
const settings = reactive<Settings>({ ...saved })
const show = () => Object.assign(settings, saved, pending)

/** Call once at startup, before mounting. Starts with the copy on this device, so nothing flashes. */
export function initSettings() {
  saved = parseSettings(readJson(localStorage, STORAGE_KEY))
  show()
  watch(settings, () => writeJson(localStorage, STORAGE_KEY, settings))
  watchEffect(() =>
    document.documentElement.toggleAttribute('data-compact', settings.compactTables),
  )
}

/** Gets the settings of the signed-in user. */
export async function loadSettings() {
  saved = parseSettings(await settingsService.getSettings())
  show()
}

/** Goes back to the defaults, so nobody gets the settings of the person before. */
export function resetSettings() {
  saved = parseSettings(null)
  show()
}

/** Keeps the look of the app after signing out, but leaves no amount on this device. */
export function forgetBalance() {
  saved.startingBalanceCents = 0
  show()
  writeJson(localStorage, STORAGE_KEY, settings)
}

/** For a form: changes only after the server has saved it, and rejects when that fails. */
export async function saveStartingBalance(startingBalanceCents: number) {
  await settingsService.updateSettings({ startingBalanceCents })
  saved.startingBalanceCents = startingBalanceCents
  show()
}

/** One request at a time, so the last choice always wins. */
async function savePending() {
  if (isSaving) return
  isSaving = true
  while (Object.keys(pending).length > 0) {
    const changes = pending
    pending = {}
    try {
      saved = parseSettings(await settingsService.updateSettings(changes))
    } catch (error) {
      useToast().showToast(
        error instanceof ServiceError
          ? error.message
          : 'Could not save this setting. Please try again.',
        4000,
      )
    }
    // After a failure, this brings the old value back
    show()
  }
  isSaving = false
}

function change(changes: Partial<Settings>) {
  Object.assign(pending, changes)
  show()
  return savePending()
}

/** The settings of the signed-in user. To change them, see useEditableSettings. */
export const useSettings = (): Readonly<Settings> => settings

/** The same settings for a form: setting a value also saves it. */
export function useEditableSettings() {
  const fields = (Object.keys(choices) as (keyof Choices)[]).map((key) => [
    key,
    computed({ get: () => settings[key], set: (value) => void change({ [key]: value }) }),
  ])
  return reactive(Object.fromEntries(fields)) as Choices
}
