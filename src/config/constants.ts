const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim()

if (!configuredApiBaseUrl) {
  throw new Error('La variable VITE_API_BASE_URL no está definida.')
}

export const API_CONFIG = {
  baseUrl: configuredApiBaseUrl.replace(/\/$/, ''),
  timeoutMs: 10_000,
  endpoints: {
    accountRegistration: '/api/v1/accounts',
    documentTypes: '/api/v1/catalog/document-types',
    login: '/api/v1/auth/login',
    refresh: '/api/v1/auth/refresh',
    logout: '/api/v1/auth/logout',
    activations: '/api/v1/auth/activations',
    confirmActivation: '/api/v1/auth/activations/confirm',
  },
} as const

export const SESSION_REFRESH_LEAD_MS = 30_000

export const APP_ROUTES = {
  auth: '/',
  activation: '/activar',
  dashboard: '/app',
  tournamentCreate: '/app/tournaments/new',
} as const

export const STORAGE_KEYS = {
  authenticatedSession: 'win-amateur:authenticated-session',
  deviceId: 'win-amateur:device-id',
  temporarySession: 'win-amateur:temporary-session',
} as const

export const FORM_CONSTRAINTS = {
  personNameMaxLength: 100,
  documentNumberMaxLength: 60,
  emailMaxLength: 254,
  usernameMaxLength: 100,
  passwordMinLength: 8,
  passwordMaxLength: 72,
  activationCodeLength: 6,
} as const

export const VALIDATION_PATTERNS = {
  activationCode: '[0-9]{6}',
  password: '(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9]).{8,72}',
} as const

export const MAX_BIRTH_DATE = new Date().toISOString().slice(0, 10)
