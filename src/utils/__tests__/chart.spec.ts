import { describe, expect, it } from 'vitest'
import { axisTicks, formatAxis } from '../chart'

const labels = (cents: number) => axisTicks(cents).map(formatAxis)

describe('axisTicks', () => {
  it('rounds up to short labels at any size', () => {
    expect(labels(199500)).toEqual(['0', '500', '1K', '1.5K', '2K'])
    expect(labels(1200)).toEqual(['0', '5', '10', '15'])
    expect(labels(3_000_000)).toEqual(['0', '10K', '20K', '30K'])
    expect(labels(0)).toEqual(['0', '1'])
  })

  it('goes below zero for losses', () => {
    expect(axisTicks(150000, -40000).map(formatAxis)).toEqual(['-500', '0', '500', '1K', '1.5K'])
  })

  it('never ends below the highest amount', () => {
    for (let cents = 1; cents < 1e9; cents = Math.ceil(cents * 1.37)) {
      expect(axisTicks(cents).at(-1)).toBeGreaterThanOrEqual(cents)
    }
  })
})
