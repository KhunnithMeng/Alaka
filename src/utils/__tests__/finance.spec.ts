import { describe, expect, it } from 'vitest'
import { percentChange, savingsRate } from '../finance'

describe('savingsRate', () => {
  it('handles savings, deficits and no income', () => {
    expect(savingsRate(1000, 250)).toBe(0.75)
    expect(savingsRate(1000, 1500)).toBe(-0.5)
    expect(savingsRate(0, 500)).toBeNull()
  })
})

describe('percentChange', () => {
  it('compares with the previous amount, or has nothing to compare with', () => {
    expect(percentChange(199500, 150000)).toBeCloseTo(33)
    expect(percentChange(50, 100)).toBe(-50)
    expect(percentChange(100, 0)).toBeNull()
    // Going from a loss to a profit is a rise
    expect(percentChange(100, -100)).toBe(200)
  })
})
