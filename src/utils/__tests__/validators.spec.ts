import { describe, expect, it } from 'vitest'
import { maxBytes, phone } from '../validators'

describe('maxBytes', () => {
  const check = (value: string) => maxBytes(72, 'Too long')(value, {})

  it('counts bytes, not letters', () => {
    expect(check('a'.repeat(72))).toBeUndefined()
    expect(check('a'.repeat(73))).toBe('Too long')
    // A Khmer letter takes three bytes
    expect(check('ក'.repeat(24))).toBeUndefined()
    expect(check('ក'.repeat(25))).toBe('Too long')
  })
})

describe('phone', () => {
  const check = (value: string) => phone('Invalid')(value, {})

  it.each(['', '  ', '012 345 678', '+855 12-345-678', '(023) 123 456'])('accepts "%s"', (value) =>
    expect(check(value)).toBeUndefined(),
  )
  it.each(['12345', 'call me', '012 345 678 ext', '1234567890123456'])('rejects "%s"', (value) =>
    expect(check(value)).toBe('Invalid'),
  )
})
