const INTERVALS = 4

/**
 * Axis labels from zero to a round number at or above the highest amount, all in cents.
 * Steps are 1, 2, 2.5 or 5 times a power of ten dollars, so labels stay short.
 */
export function axisTicks(highestCents: number) {
  const target = Math.max(highestCents / INTERVALS, 100)
  const power = 10 ** Math.floor(Math.log10(target))
  const step = ([1, 2, 2.5, 5].find((factor) => factor * power >= target) ?? 10) * power
  return Array.from({ length: INTERVALS + 1 }, (_, index) => index * step)
}

const axisFormat = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 })

/** 150000 -> "1.5K" */
export const formatAxis = (cents: number) => axisFormat.format(cents / 100)
