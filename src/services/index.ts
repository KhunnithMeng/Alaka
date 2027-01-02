import { apiAuthService } from './api/authService'
import { mockFinanceService } from './mock/financeService'
import type { AuthService, FinanceService } from './types'

export const authService: AuthService = apiAuthService
// Still sample data that lasts until the page is reloaded
export const financeService: FinanceService = mockFinanceService

export { ServiceError } from './types'
