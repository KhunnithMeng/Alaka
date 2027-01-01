import { mockAuthService } from './mock/authService'
import { mockFinanceService } from './mock/financeService'
import type { AuthService, FinanceService } from './types'

// Swap these for real API clients; nothing else in the app needs to change.
export const authService: AuthService = mockAuthService
export const financeService: FinanceService = mockFinanceService

export { ServiceError } from './types'
