import type { LoginResponse } from './auth'

export interface AuthenticatedSession extends LoginResponse {
  accessExpiresAt: number
}

export interface TemporarySession {
  firstName: string
  email: string
  username: string
}
