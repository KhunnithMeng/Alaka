import { describe, expect, it } from 'vitest'
import { phone } from '../validators'

describe('phone', () => {
  const check = (value: string) => phone('Invalid')(value, {})

  it.each(['', '  ', '012 345 678', '+855 12-345-678', '(023) 123 456'])('accepts "%s"', (value) =>
    expect(check(value)).toBeUndefined(),
  )
  it.each(['12345', 'call me', '012 345 678 ext', '1234567890123456'])('rejects "%s"', (value) =>
    expect(check(value)).toBe('Invalid'),
  )
})
