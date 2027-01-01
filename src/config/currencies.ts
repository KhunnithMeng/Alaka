import type { Currency } from '@/types'

/** Records are saved in US dollars. This fixed rate only changes how they are shown and typed. */
export const RIEL_PER_DOLLAR = 4100

/**
 * One cent is 41 riel, so riel are shown in steps of 50. An amount typed in these steps
 * still shows the same after it was saved in cents.
 */
export const RIEL_STEP = 50

export const currencies: Record<
  Currency,
  { label: string; symbol: string; placeholder: string; amountError: string }
> = {
  USD: {
    label: 'USD ($)',
    symbol: '$',
    placeholder: '0.00',
    amountError: 'Enter an amount above zero, such as 12.50.',
  },
  KHR: {
    label: 'KHR (៛)',
    symbol: '៛',
    placeholder: '0',
    amountError: `Enter an amount in steps of ${RIEL_STEP} riel, such as 10,000.`,
  },
}
