import { describe, expect, it } from 'vitest'
import {
  addDays,
  addMonths,
  countCalendarUnits,
  daysInMonth,
  formatDate,
  formatShortMonth,
  shiftMonth,
  toDateString,
  weekdayIndex,
} from '../date'

describe('date', () => {
  it('uses the local calendar date, even just after midnight', () => {
    expect(toDateString(new Date(2026, 0, 5, 0, 1))).toBe('2026-01-05')
    expect(toDateString(new Date(2026, 11, 31, 23, 59))).toBe('2026-12-31')
  })

  it('moves across months and years', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28')
    expect(addMonths('2026-01-15', -1)).toBe('2025-12-15')
  })

  it('moves and names months', () => {
    expect(shiftMonth('2026-12', 1)).toBe('2027-01')
    expect(shiftMonth('2026-01', -1)).toBe('2025-12')
    expect(formatShortMonth('2026-09')).toBe('Sep')
  })

  it('describes a month', () => {
    expect(daysInMonth('2028-02-10')).toHaveLength(29)
    expect(weekdayIndex('2026-12-28', 'monday')).toBe(0) // Monday
    expect(formatDate('2026-12-30')).toBe('30 Dec 2026')
  })

  it('counts calendar units, including both ends', () => {
    expect(countCalendarUnits('2026-12-30', '2026-12-30', 'day')).toBe(1)
    expect(countCalendarUnits('2026-12-31', '2027-01-01', 'month')).toBe(2)
    expect(countCalendarUnits('2024-11-05', '2026-12-30', 'year')).toBe(3)
  })
})
