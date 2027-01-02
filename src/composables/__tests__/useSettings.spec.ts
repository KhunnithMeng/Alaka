import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ServiceError, settingsService } from '@/services'
import type { Settings } from '@/types'
import { loadSettings, parseSettings, useEditableSettings, useSettings } from '../useSettings'
import { useToast } from '../useToast'

const settings = useSettings()
const form = useEditableSettings()
const server = (changes: Partial<Settings> = {}) => ({ ...parseSettings(null), ...changes })
const settled = () => new Promise((resolve) => setTimeout(resolve))

describe('saving settings', () => {
  beforeEach(async () => {
    vi.restoreAllMocks()
    vi.spyOn(settingsService, 'getSettings').mockResolvedValue(server({ dateFormat: 'iso' }))
    await loadSettings()
  })

  it('shows the settings of the signed-in user', () => {
    expect(settings).toEqual(server({ dateFormat: 'iso' }))
  })

  it('shows a change at once and sends only that change', async () => {
    const update = vi.spyOn(settingsService, 'updateSettings')
    update.mockResolvedValue(server({ dateFormat: 'iso', theme: 'dark' }))
    form.theme = 'dark'
    expect(settings.theme).toBe('dark')
    expect(update).toHaveBeenCalledExactlyOnceWith({ theme: 'dark' })
    await settled()
    expect(settings).toEqual(server({ dateFormat: 'iso', theme: 'dark' }))
  })

  it('waits for the answer before sending the next change, so the last choice wins', async () => {
    let current = server()
    const answers: (() => void)[] = []
    const update = vi.spyOn(settingsService, 'updateSettings').mockImplementation(
      (changes) =>
        new Promise((resolve) =>
          answers.push(() => resolve((current = { ...current, ...changes }))),
        ),
    )
    form.currency = 'KHR'
    form.currency = 'USD'
    form.currency = 'KHR'
    form.weekStart = 'sunday'
    expect(update).toHaveBeenCalledTimes(1)

    answers[0]!()
    await settled()
    expect(update).toHaveBeenCalledTimes(2)
    expect(update).toHaveBeenLastCalledWith({ currency: 'KHR', weekStart: 'sunday' })
    expect(settings.weekStart).toBe('sunday')
    answers[1]!()
    await settled()
    expect(settings).toEqual(server({ currency: 'KHR', weekStart: 'sunday' }))
  })

  it('goes back to the saved value and says why when saving fails', async () => {
    vi.spyOn(settingsService, 'updateSettings').mockRejectedValue(new ServiceError('No server'))
    form.dateFormat = 'slash'
    expect(settings.dateFormat).toBe('slash')
    await settled()
    expect(settings.dateFormat).toBe('iso')
    expect(useToast().message.value).toBe('No server')
  })
})
