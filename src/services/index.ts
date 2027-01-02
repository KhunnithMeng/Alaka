import { apiAuthService } from './api/authService'
import { apiFinanceService } from './api/financeService'
import { apiSettingsService } from './api/settingsService'
import type { AuthService, FinanceService, SettingsService } from './types'

export const authService: AuthService = apiAuthService
export const financeService: FinanceService = apiFinanceService
export const settingsService: SettingsService = apiSettingsService

export { onSessionEnded, SESSION_ENDED } from './api/client'
export { ServiceError } from './types'
