const INTERVALS = 4

/**
 * Evenly spaced axis values in cents that cover everything from the lowest to the highest
 * amount, and always include zero. Steps are 1, 2, 2.5 or 5 times a power of ten dollars,
 * so labels stay short.
 */
export function axisTicks(highestCents: number, lowestCents = 0) {
  const target = Math.max((highestCents - lowestCents) / INTERVALS, 100)
  const power = 10 ** Math.floor(Math.log10(target))
  const step = ([1, 2, 2.5, 5].find((factor) => factor * power >= target) ?? 10) * power
  const first = Math.floor(lowestCents / step)
  const last = Math.max(Math.ceil(highestCents / step), 1)
  return Array.from({ length: last - first + 1 }, (_, index) => (first + index) * step)
}

const axisFormat = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 })

/** 150000 -> "1.5K" */
export const formatAxis = (cents: number) => axisFormat.format(cents / 100)
