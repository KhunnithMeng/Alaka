import type { Category, Kind, Transaction } from '../../types'

const categoryId = (kind: Kind, name: string) => `${kind}-${name.toLowerCase()}`

const category = (kind: Kind, name: string, hue: number): Category => ({
  id: categoryId(kind, name),
  kind,
  name,
  description: '',
  icon: name.toLowerCase(),
  hue,
})

export const seedCategories: Category[] = [
  category('expense', 'Food', 30),
  category('expense', 'Transport', 265),
  category('expense', 'Housing', 215),
  category('expense', 'Utilities', 175),
  category('expense', 'Health', 340),
  category('expense', 'Shopping', 315),
  category('income', 'Salary', 150),
  category('income', 'Freelance', 210),
  category('income', 'Investment', 45),
  category('income', 'Gift', 300),
]

type SeedRow = [kind: Kind, date: string, amountCents: number, categoryName: string, remark: string]

const rows: SeedRow[] = [
  ['expense', '2026-12-30', 450, 'Food', 'Morning coffee'],
  ['expense', '2026-12-30', 1600, 'Transport', 'Taxi to meeting'],
  ['expense', '2026-12-28', 4250, 'Food', 'Monthly grocery run for the family, including rice, vegetables, cooking oil and cleaning supplies'],
  ['expense', '2026-12-27', 9500, 'Shopping', 'Clothes'],
  ['expense', '2026-12-24', 1800, 'Transport', 'Ride to airport'],
  ['expense', '2026-12-22', 3840, 'Food', 'Restaurant'],
  ['expense', '2026-12-20', 6520, 'Utilities', 'Electricity bill'],
  ['expense', '2026-12-18', 2700, 'Transport', 'Fuel'],
  ['expense', '2026-12-15', 3000, 'Health', 'Pharmacy'],
  ['expense', '2026-12-10', 5900, 'Shopping', 'Headphones'],
  ['expense', '2026-12-05', 1275, 'Food', 'Lunch with team'],
  ['expense', '2026-12-01', 45000, 'Housing', 'Monthly rent'],
  ['expense', '2026-11-01', 45000, 'Housing', 'Monthly rent'],
  ['expense', '2026-10-12', 8500, 'Food', 'Family dinner'],
  ['expense', '2026-09-14', 16000, 'Food', 'Groceries'],
  ['expense', '2026-09-01', 45000, 'Housing', 'Monthly rent'],
  ['expense', '2026-08-20', 9500, 'Transport', 'Motorbike service'],
  ['expense', '2026-08-01', 45000, 'Housing', 'Monthly rent'],
  ['expense', '2026-07-09', 21000, 'Health', 'Clinic visit'],
  ['expense', '2026-07-01', 45000, 'Housing', 'Monthly rent'],
  ['expense', '2025-12-18', 12000, 'Health', 'Dental check-up'],
  ['expense', '2024-11-20', 90000, 'Health', 'Hospital bill'],
  ['expense', '2024-11-05', 45000, 'Housing', 'Monthly rent'],
  ['income', '2026-12-30', 8000, 'Freelance', 'Poster design'],
  ['income', '2026-12-27', 32000, 'Freelance', 'Logo design'],
  ['income', '2026-12-20', 4500, 'Investment', 'Dividend'],
  ['income', '2026-12-10', 5000, 'Gift', 'Birthday gift'],
  ['income', '2026-12-01', 150000, 'Salary', 'December salary'],
  ['income', '2026-11-01', 150000, 'Salary', 'November salary'],
  ['income', '2026-10-01', 150000, 'Salary', 'October salary'],
  ['income', '2026-09-01', 145000, 'Salary', 'September salary'],
  ['income', '2026-08-01', 145000, 'Salary', 'August salary'],
  ['income', '2026-07-01', 145000, 'Salary', 'July salary'],
  ['income', '2025-12-01', 140000, 'Salary', 'December salary'],
  ['income', '2024-11-01', 110000, 'Salary', 'November salary'],
]

export const seedTransactions: Transaction[] = rows.map(
  ([kind, date, amountCents, categoryName, remark], index) => ({
    id: `transaction-${index + 1}`,
    kind,
    date,
    amountCents,
    categoryId: categoryId(kind, categoryName),
    remark,
  }),
)
