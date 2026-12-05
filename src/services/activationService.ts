import { API_CONFIG } from '../config/constants'
import { requestApi } from './apiClient'

export async function requestActivationCode(email: string) {
  await requestApi(API_CONFIG.endpoints.activations, { body: { email } })
}

export async function confirmAccountActivation(email: string, code: string) {
  await requestApi(API_CONFIG.endpoints.confirmActivation, { body: { email, code } })
}
