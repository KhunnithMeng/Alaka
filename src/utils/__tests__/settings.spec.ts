import { afterEach, describe, expect, it } from 'vitest'
import { parseSettings, useSettings } from '@/composables/useSettings'
import type { Settings, Transaction } from '@/types'
import { axisTicks, formatAxis } from '../chart'
import { formatDate, weekdayIndex } from '../date'
import { centsToInput, formatMoney, formatMoneyCompact, parseMoney } from '../money'
import { emptyFilters, filterTransactions } from '../transactions'

// The app changes them through useEditableSettings, which also saves
const settings = useSettings() as Settings
afterEach(() => void Object.assign(settings, parseSettings(null)))

it('keeps only valid saved settings', () => {
  expect(parseSettings({ currency: 'KHR', dateFormat: 'other', compactTables: 'yes' })).toEqual({
    ...parseSettings(null),
    currency: 'KHR',
  })
  expect(parseSettings('broken').weeklySummary).toBe(true)
  expect(parseSettings({ startingBalanceCents: -5000 }).startingBalanceCents).toBe(-5000)
  expect(parseSettings({ startingBalanceCents: '5000' }).startingBalanceCents).toBe(0)
})

describe('riel', () => {
  it('converts amounts to riel', () => {
    settings.currency = 'KHR'
    expect(formatMoney(1000)).toBe('៛41,000')
    expect(formatMoney(-25000)).toBe('-៛1,025,000')
    expect(formatMoney(0)).toBe('៛0')
    expect(formatMoneyCompact(716665)).toBe('៛29.4M')
    expect(centsToInput(450)).toBe('18450')
  })

  it('shows typed amounts unchanged after saving in cents', () => {
    settings.currency = 'KHR'
    for (let riel = 50; riel < 500_000; riel += 50) {
      expect(centsToInput(parseMoney(String(riel))!)).toBe(String(riel))
    }
    expect(parseMoney('10,000')).toBe(244)
  })

  it.each(['', '12.50', '10020', '-50', 'abc'])('rejects "%s"', (text) => {
    settings.currency = 'KHR'
    expect(parseMoney(text)).toBeNull()
  })

  it('uses round riel on chart axes', () => {
    settings.currency = 'KHR'
    expect(axisTicks(199500).map(formatAxis)).toEqual(['0', '2.5M', '5M', '7.5M', '10M'])
  })

  it('filters by the amount shown', () => {
    settings.currency = 'KHR'
    const item = { amountCents: 244, remark: '', date: '2026-12-01' } as Transaction
    const find = (amount: string) => filterTransactions([item], { ...emptyFilters(), amount })
    expect(find('10,000')).toHaveLength(1)
    expect(find('10050')).toHaveLength(0)
    expect(find('10001')).toHaveLength(0)
  })
})

it('formats dates and weeks as chosen', () => {
  expect(formatDate('2026-12-05')).toBe('5 Dec 2026')
  settings.dateFormat = 'slash'
  expect(formatDate('2026-12-05')).toBe('05/12/2026')
  settings.dateFormat = 'iso'
  expect(formatDate('2026-12-05')).toBe('2026-12-05')
  // A Sunday
  expect(weekdayIndex('2026-12-06', 'monday')).toBe(6)
  expect(weekdayIndex('2026-12-06', 'sunday')).toBe(0)
})
