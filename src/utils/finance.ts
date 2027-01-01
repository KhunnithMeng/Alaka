/** (income - expenses) / income, or null when there is no income to compare with. */
export const savingsRate = (incomeCents: number, expenseCents: number) =>
  incomeCents === 0 ? null : (incomeCents - expenseCents) / incomeCents
