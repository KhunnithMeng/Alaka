import { describe, expect, it } from 'vitest'
import { centsToInput, formatMoney, formatMoneyCompact, parseMoney, parseSignedMoney } from '../money'

describe('money', () => {
  it('formats cents', () => {
    expect(formatMoney(716665)).toBe('$7,166.65')
    expect(formatMoney(-500)).toBe('-$5.00')
    expect(formatMoneyCompact(716665)).toBe('$7.2K')
    expect(centsToInput(450)).toBe('4.50')
  })

  it.each([
    ['1.15', 115],
    ['4.5', 450],
    ['1,234.56', 123456],
    ['.5', 50],
    ['12.', 1200],
    ['0', 0],
  ])('parses %s', (text, cents) => expect(parseMoney(text)).toBe(cents))

  it.each(['', '.', 'abc', '-5', '1.234', '1e5'])('rejects "%s"', (text) =>
    expect(parseMoney(text)).toBeNull(),
  )
})

it.each([
  ['-50', -5000],
  [' -1,250.5', -125050],
  ['12.50', 1250],
  ['-0', 0],
  ['', null],
  ['-', null],
  ['--5', null],
  ['5-', null],
])('parses "%s" with a sign', (text, cents) => expect(parseSignedMoney(text)).toBe(cents))
