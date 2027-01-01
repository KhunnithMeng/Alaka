/** (income - expenses) / income, or null when there is no income to compare with. */
export const savingsRate = (incomeCents: number, expenseCents: number) =>
  incomeCents === 0 ? null : (incomeCents - expenseCents) / incomeCents

/** Percentage change, or null when there is no previous amount to compare with. */
export const percentChange = (currentCents: number, previousCents: number) =>
  previousCents === 0 ? null : ((currentCents - previousCents) / Math.abs(previousCents)) * 100
