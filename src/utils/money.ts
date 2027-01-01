const full = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const compact = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  minimumFractionDigits: 0,
  maximumFractionDigits: 1,
})

/** 716665 -> "$7,166.65" */
export const formatMoney = (cents: number) => full.format(cents / 100)

/** 716665 -> "$7.2K" */
export const formatMoneyCompact = (cents: number) => compact.format(cents / 100)

/** 450 -> "4.50", for editing in an input */
export const centsToInput = (cents: number) => (cents / 100).toFixed(2)

/**
 * "1,234.5" -> 123450, or null when the text is not an amount with at most two decimals.
 * Works on the text itself because 1.15 * 100 is not exact in floating point.
 */
export function parseMoney(text: string) {
  const match = /^(\d{0,9})(?:\.(\d{0,2}))?$/.exec(text.trim().replace(/,/g, ''))
  if (!match || !(match[1] || match[2])) return null
  return Number(match[1] || 0) * 100 + Number((match[2] ?? '').padEnd(2, '0'))
}
