import { describe, expect, it } from 'vitest'
import { savingsRate } from '../finance'

describe('savingsRate', () => {
  it('handles savings, deficits and no income', () => {
    expect(savingsRate(1000, 250)).toBe(0.75)
    expect(savingsRate(1000, 1500)).toBe(-0.5)
    expect(savingsRate(0, 500)).toBeNull()
  })
})
