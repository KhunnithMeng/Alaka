import type {
  Category,
  CategoryInput,
  PasswordChange,
  ProfileInput,
  Settings,
  SignInPayload,
  SignUpPayload,
  Transaction,
  TransactionInput,
  User,
} from '../types'

/** What the app needs from the server. */
export interface AuthService {
  getCurrentUser(): Promise<User | null>
  signIn(payload: SignInPayload): Promise<User>
  signUp(payload: SignUpPayload): Promise<User>
  signOut(): Promise<void>
  /** Fails when another account uses the email. A new email needs the current password. */
  updateProfile(input: ProfileInput): Promise<User>
  /** Takes an image, or null to remove the photo. */
  updatePhoto(photo: Blob | null): Promise<User>
  /** Signs out every other device. */
  changePassword(change: PasswordChange): Promise<void>
  /** Deletes the account with all its records, and signs out. */
  deleteAccount(currentPassword: string): Promise<void>
}

export interface FinanceService {
  listCategories(): Promise<Category[]>
  /** Names are unique within a kind, ignoring case. */
  createCategory(input: CategoryInput): Promise<Category>
  updateCategory(id: string, input: CategoryInput): Promise<Category>
  /**
   * Moves the category's records to another category of the same kind, then deletes it.
   * Fails without a target when records exist, and for the last category of a kind.
   */
  deleteCategory(id: string, moveRecordsToId?: string): Promise<void>
  listTransactions(): Promise<Transaction[]>
  createTransaction(input: TransactionInput): Promise<Transaction>
  updateTransaction(id: string, input: TransactionInput): Promise<Transaction>
  deleteTransaction(id: string): Promise<void>
}

export interface SettingsService {
  getSettings(): Promise<Settings>
  /** Takes only what changed, and returns all settings. */
  updateSettings(changes: Partial<Settings>): Promise<Settings>
}

/** An expected failure whose message is safe to show to the user. */
export class ServiceError extends Error {
  override name = 'ServiceError'

  constructor(
    message: string,
    /** The HTTP status, when the server answered */
    readonly status?: number,
  ) {
    super(message)
  }
}
