import { addDays, addMonths, countCalendarUnits, isDate, monthOf, shiftMonth } from './date'

export type ReportPeriod = 'today' | 'month' | 'year' | 'custom'

export interface ReportRange {
  from: string
  to: string
  /** The period before, which the report compares with */
  previousFrom: string
  previousTo: string
}

export interface ReportSelection {
  period: ReportPeriod
  range: ReportRange
}

const isPeriod = (value: unknown): value is ReportPeriod =>
  value === 'today' || value === 'month' || value === 'year' || value === 'custom'

/** The dates a period covers. `from` and `to` only matter for a single day or a custom period. */
function toRange(period: ReportPeriod, from: string, to: string, today: string): ReportRange {
  if (period === 'month') {
    const first = `${monthOf(today)}-01`
    return {
      from: first,
      to: today,
      previousFrom: addMonths(first, -1),
      previousTo: addDays(first, -1),
    }
  }
  if (period === 'year') {
    const first = `${today.slice(0, 4)}-01-01`
    return {
      from: first,
      to: today,
      previousFrom: addMonths(first, -12),
      previousTo: addMonths(today, -12),
    }
  }
  const days = countCalendarUnits(from, to, 'day')
  return {
    from,
    to,
    previousFrom: addDays(from, -days),
    previousTo: addDays(from, -1),
  }
}

/**
 * Reads the report period from URL values: ?period=today&from=…, ?period=custom&from=…&to=….
 * Anything missing, invalid or in the future falls back to a default.
 */
export function parseReportQuery(query: Record<string, unknown>, today: string): ReportSelection {
  const period = isPeriod(query.period) ? query.period : 'month'
  const readDate = (value: unknown, fallback: string) =>
    typeof value === 'string' && isDate(value) && value <= today ? value : fallback

  if (period === 'today') {
    const day = readDate(query.from, today)
    return { period, range: toRange(period, day, day, today) }
  }
  const to = readDate(query.to, today)
  // Three months, counting the last one
  const from = readDate(query.from, addMonths(`${monthOf(to)}-01`, -2))
  return { period, range: toRange(period, from > to ? to : from, to, today) }
}

const MAX_MONTHS = 12

/**
 * The months in the report chart, oldest first. This month shows six months for context.
 * Longer periods show their own months, up to the last twelve, cut to the chosen dates.
 */
export function reportMonths({ period, range }: ReportSelection) {
  const last = monthOf(range.to)
  const count =
    period === 'month' ? 6 : Math.min(countCalendarUnits(range.from, range.to, 'month'), MAX_MONTHS)
  return Array.from({ length: count }, (_, index) => {
    const month = shiftMonth(last, index - count + 1)
    const first = `${month}-01`
    return {
      month,
      from: period !== 'month' && range.from > first ? range.from : first,
      to: month === last ? range.to : addDays(addMonths(first, 1), -1),
    }
  })
}
