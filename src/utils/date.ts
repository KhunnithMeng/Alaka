import { useSettings } from '@/composables/useSettings'
import type { Settings } from '@/types'

// Dates are plain YYYY-MM-DD strings, which sort and compare correctly as text.
// They are converted through UTC only for arithmetic and labels, so time zones cannot shift a day.

const pad = (value: number) => String(value).padStart(2, '0')
const toUtc = (date: string) => new Date(`${date}T00:00:00Z`)
const fromUtc = (date: Date) => date.toISOString().slice(0, 10)

const formatter = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' })
const mediumDateFormat = formatter({ day: 'numeric', month: 'short', year: 'numeric' })
const weekdayFormat = formatter({ weekday: 'long' })
const monthFormat = formatter({ month: 'long', year: 'numeric' })

/** The calendar date in the user's own time zone. */
export const toDateString = (now: Date) =>
  `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`

/** Whether a text is a real YYYY-MM-DD date. "2026-02-30" is not. */
export function isDate(text: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false
  const date = toUtc(text)
  return !Number.isNaN(date.getTime()) && fromUtc(date) === text
}

/** "2026-12-30" -> "30 Dec 2026", or the format chosen in Settings */
export function formatDate(date: string) {
  const { dateFormat } = useSettings()
  if (dateFormat === 'iso') return date
  if (dateFormat === 'slash') return date.split('-').reverse().join('/')
  return mediumDateFormat.format(toUtc(date))
}
/** "2026-12-30" -> "Wednesday" */
export const formatWeekday = (date: string) => weekdayFormat.format(toUtc(date))
/** "2026-12-30" -> "December 2026" */
export const formatMonth = (date: string) => monthFormat.format(toUtc(date))

// en-GB shortens September to "Sept", so month names come from en-US
const shortMonthFormat = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' })

const monthNameFormat = formatter({ month: 'long' })

/** "2026-12" -> "December" */
export const formatMonthName = (month: string) => monthNameFormat.format(toUtc(`${month}-01`))

/** "2026-12" or "2026-12-30" -> "Dec" */
export const formatShortMonth = (date: string) =>
  shortMonthFormat.format(toUtc(`${date.slice(0, 7)}-01`))

/** "2026-12-30" -> "2026-12" */
export const monthOf = (date: string) => date.slice(0, 7)

/** Moves a YYYY-MM month: "2026-12" + 1 = "2027-01" */
export const shiftMonth = (month: string, by: number) => monthOf(addMonths(`${month}-01`, by))

export function addDays(date: string, days: number) {
  const result = toUtc(date)
  result.setUTCDate(result.getUTCDate() + days)
  return fromUtc(result)
}

/** Moves by whole months, keeping the day when it exists: 31 Jan + 1 month = 28 Feb. */
export function addMonths(date: string, months: number) {
  const source = toUtc(date)
  const year = source.getUTCFullYear()
  const month = source.getUTCMonth() + months
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
  return fromUtc(new Date(Date.UTC(year, month, Math.min(source.getUTCDate(), lastDay))))
}

/** Every date in the month that contains the given date. */
export function daysInMonth(date: string) {
  const first = `${date.slice(0, 7)}-01`
  const count = Number(addDays(addMonths(first, 1), -1).slice(8))
  return Array.from({ length: count }, (_, index) => addDays(first, index))
}

/** Position in the week, from 0 to 6. */
export const weekdayIndex = (date: string, weekStart: Settings['weekStart']) =>
  (toUtc(date).getUTCDay() + (weekStart === 'monday' ? 6 : 0)) % 7

export type DateUnit = 'day' | 'month' | 'year'

/** Calendar days, months or years from one date through another, counting both ends. */
export function countCalendarUnits(from: string, to: string, unit: DateUnit) {
  const start = toUtc(from)
  const end = toUtc(to)
  const years = end.getUTCFullYear() - start.getUTCFullYear()
  const spans = {
    day: (end.getTime() - start.getTime()) / 86_400_000,
    month: years * 12 + end.getUTCMonth() - start.getUTCMonth(),
    year: years,
  }
  return Math.max(spans[unit], 0) + 1
}
