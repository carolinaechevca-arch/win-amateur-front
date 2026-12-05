import { API_CONFIG } from '../config/constants'
import type { AccountRegistrationRequest, AccountRegistrationResponse } from '../types/account'
import { requestJson } from './apiClient'

export function registerAccount(payload: AccountRegistrationRequest) {
  return requestJson<AccountRegistrationResponse>(API_CONFIG.endpoints.accountRegistration, { body: payload })
}
