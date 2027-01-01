import { describe, expect, it } from 'vitest'
import { parseReportQuery, reportMonths } from '../report'

const range = (query: Record<string, unknown>, today = '2026-12-30') => {
  const { from, to, previousFrom, previousTo } = parseReportQuery(query, today).range
  return [from, to, previousFrom, previousTo]
}

describe('parseReportQuery', () => {
  it('compares this month with the month before', () => {
    expect(range({})).toEqual(['2026-12-01', '2026-12-30', '2026-11-01', '2026-11-30'])
    expect(range({}, '2027-01-02')).toEqual([
      '2027-01-01',
      '2027-01-02',
      '2026-12-01',
      '2026-12-31',
    ])
  })

  it('compares this year with the same part of last year, also on 29 February', () => {
    expect(range({ period: 'year' })).toEqual([
      '2026-01-01',
      '2026-12-30',
      '2025-01-01',
      '2025-12-30',
    ])
    expect(range({ period: 'year' }, '2028-02-29').at(-1)).toBe('2027-02-28')
  })

  it('compares custom dates with the same number of days before', () => {
    expect(range({ period: 'custom', from: '2026-12-11', to: '2026-12-20' })).toEqual([
      '2026-12-11',
      '2026-12-20',
      '2026-12-01',
      '2026-12-10',
    ])
    expect(range({ period: 'custom' }).slice(0, 2)).toEqual(['2026-10-01', '2026-12-30'])
  })

  it('ignores dates that are invalid, in the future or the wrong way round', () => {
    expect(range({ period: 'today', from: '2026-02-30' })[0]).toBe('2026-12-30')
    expect(range({ period: 'today', from: '2030-01-01' })[0]).toBe('2026-12-30')
    expect(range({ period: 'custom', from: '2026-12-20', to: '2026-12-10' }).slice(0, 2)).toEqual([
      '2026-12-10',
      '2026-12-10',
    ])
    expect(parseReportQuery({ period: 'nonsense' }, '2026-12-30').period).toBe('month')
  })
})

describe('reportMonths', () => {
  const months = (query: Record<string, unknown>) =>
    reportMonths(parseReportQuery(query, '2026-12-30'))

  it('shows six months for this month, and the months so far for this year', () => {
    expect(months({}).map((item) => item.month)).toEqual([
      '2026-07',
      '2026-08',
      '2026-09',
      '2026-10',
      '2026-11',
      '2026-12',
    ])
    expect(months({ period: 'year' })).toHaveLength(12)
  })

  it('cuts custom months to the chosen dates and stops at twelve', () => {
    expect(months({ period: 'custom', from: '2026-10-15', to: '2026-11-10' })).toEqual([
      { month: '2026-10', from: '2026-10-15', to: '2026-10-31' },
      { month: '2026-11', from: '2026-11-01', to: '2026-11-10' },
    ])
    const long = months({ period: 'custom', from: '2024-01-15' })
    expect(long).toHaveLength(12)
    expect(long[0]!.from).toBe('2026-01-01')
  })
})
