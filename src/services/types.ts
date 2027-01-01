import type {
  Category,
  CategoryInput,
  SignInPayload,
  SignUpPayload,
  Transaction,
  TransactionInput,
  User,
} from '@/types'

/** Contracts a real API client must fulfil to replace the mocks. */
export interface AuthService {
  getCurrentUser(): Promise<User | null>
  signIn(payload: SignInPayload): Promise<User>
  signUp(payload: SignUpPayload): Promise<User>
  signOut(): Promise<void>
}

export interface FinanceService {
  listCategories(): Promise<Category[]>
  /** Names are unique within a kind, ignoring case. */
  createCategory(input: CategoryInput): Promise<Category>
  updateCategory(id: string, input: CategoryInput): Promise<Category>
  listTransactions(): Promise<Transaction[]>
  createTransaction(input: TransactionInput): Promise<Transaction>
  updateTransaction(id: string, input: TransactionInput): Promise<Transaction>
  deleteTransaction(id: string): Promise<void>
}

/** An expected failure whose message is safe to show to the user. */
export class ServiceError extends Error {
  override name = 'ServiceError'
}
