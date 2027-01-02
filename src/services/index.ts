import { apiAuthService } from './api/authService'
import { apiFinanceService } from './api/financeService'
import type { AuthService, FinanceService } from './types'

export const authService: AuthService = apiAuthService
export const financeService: FinanceService = apiFinanceService

export { onSessionEnded, SESSION_ENDED } from './api/client'
export { ServiceError } from './types'
