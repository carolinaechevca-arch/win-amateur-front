import { API_CONFIG } from '../config/constants'
import type { LoginRequest, LoginResponse, RefreshResponse } from '../types/auth'
import { requestApi, requestJson } from './apiClient'

export { ApiError as AuthenticationError } from './apiClient'

export function login(payload: LoginRequest) {
  return requestJson<LoginResponse>(API_CONFIG.endpoints.login, { body: payload })
}

export async function refreshSession(refreshToken: string) {
  const response = await requestJson<{ data: RefreshResponse }>(API_CONFIG.endpoints.refresh, {
    body: { refreshToken },
  })
  return response.data
}

export async function logout(accessToken: string) {
  await requestApi(API_CONFIG.endpoints.logout, { method: 'POST', accessToken })
}
