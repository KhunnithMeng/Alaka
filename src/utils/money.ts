import { useSettings } from '@/composables/useSettings'
import { RIEL_PER_DOLLAR, RIEL_STEP } from '@/config/currencies'
import type { Currency } from '@/types'

// Amounts are whole US cents everywhere in the app. These functions are the only place that
// converts them to and from the currency chosen in Settings.

const createFormats = (currency: Currency, decimals: number) => {
  const options = { style: 'currency', currency, currencyDisplay: 'narrowSymbol' } as const
  return {
    full: new Intl.NumberFormat('en-US', {
      ...options,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }),
    compact: new Intl.NumberFormat('en-US', {
      ...options,
      notation: 'compact',
      minimumFractionDigits: 0,
      maximumFractionDigits: 1,
    }),
  }
}
const formats = { USD: createFormats('USD', 2), KHR: createFormats('KHR', 0) }

/** How much one dollar is in the chosen currency. */
export const currencyRate = () => (useSettings().currency === 'KHR' ? RIEL_PER_DOLLAR : 1)

function toShown(cents: number) {
  if (useSettings().currency === 'USD') return cents / 100
  // Adding zero turns -0 into 0
  return Math.round((cents * RIEL_PER_DOLLAR) / 100 / RIEL_STEP) * RIEL_STEP + 0
}

/** 716665 -> "$7,166.65" or "៛29,383,250" */
export const formatMoney = (cents: number) =>
  formats[useSettings().currency].full.format(toShown(cents))

/** 716665 -> "$7.2K" or "៛29.4M" */
export const formatMoneyCompact = (cents: number) =>
  formats[useSettings().currency].compact.format(toShown(cents))

/** 450 -> "4.50" or "18450", for editing in an input */
export const centsToInput = (cents: number) =>
  toShown(cents).toFixed(useSettings().currency === 'USD' ? 2 : 0)

/**
 * "1,234.5" -> 123450, or null when the text is not an amount with at most two decimals.
 * Works on the text itself because 1.15 * 100 is not exact in floating point.
 * Riel must be whole and in steps of RIEL_STEP.
 */
export function parseMoney(text: string) {
  const digits = text.trim().replace(/,/g, '')
  if (useSettings().currency === 'KHR') {
    if (!/^\d{1,12}$/.test(digits) || Number(digits) % RIEL_STEP !== 0) return null
    return Math.round((Number(digits) * 100) / RIEL_PER_DOLLAR)
  }
  const match = /^(\d{0,9})(?:\.(\d{0,2}))?$/.exec(digits)
  if (!match || !(match[1] || match[2])) return null
  return Number(match[1] || 0) * 100 + Number((match[2] ?? '').padEnd(2, '0'))
}

/** Like parseMoney, but "-50" is also an amount. */
export function parseSignedMoney(text: string) {
  const [, minus, amount = ''] = /^\s*(-?)(.*)$/.exec(text) ?? []
  const cents = parseMoney(amount)
  return minus && cents ? -cents : cents
}
