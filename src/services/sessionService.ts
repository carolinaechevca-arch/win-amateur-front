import { STORAGE_KEYS } from '../config/constants'
import type { LoginResponse } from '../types/auth'
import type { AuthenticatedSession, TemporarySession } from '../types/session'
import { ApiError } from './apiClient'
import { logout, refreshSession } from './authService'

export const SESSION_EVENT = 'win-amateur:session'

let pendingRefresh: { sessionId: string; token: string; request: Promise<AuthenticatedSession> } | null = null

function getStored<T>(key: string): T | null {
  const stored = sessionStorage.getItem(key)
  if (!stored) return null

  try {
    return JSON.parse(stored) as T
  } catch {
    sessionStorage.removeItem(key)
    return null
  }
}

export function saveAuthenticatedSession(session: LoginResponse) {
  const stored: AuthenticatedSession = { ...session, accessExpiresAt: Date.now() + session.expiresIn * 1000 }
  sessionStorage.setItem(STORAGE_KEYS.authenticatedSession, JSON.stringify(stored))
  window.dispatchEvent(new Event(SESSION_EVENT))
  return stored
}

export function getAuthenticatedSession(): AuthenticatedSession | null {
  const stored = getStored<AuthenticatedSession>(STORAGE_KEYS.authenticatedSession)
  if (!stored) return null

  if (typeof stored.accessToken !== 'string' || !stored.accessToken
    || typeof stored.refreshToken !== 'string' || !stored.refreshToken
    || typeof stored.sessionId !== 'string' || !stored.sessionId
    || typeof stored.email !== 'string' || !Number.isFinite(stored.expiresIn) || stored.expiresIn <= 0) {
    sessionStorage.removeItem(STORAGE_KEYS.authenticatedSession)
    return null
  }

  return { ...stored, accessExpiresAt: Number.isFinite(stored.accessExpiresAt) ? stored.accessExpiresAt : 0 }
}

export function refreshAuthenticatedSession(session: AuthenticatedSession) {
  if (pendingRefresh?.token === session.refreshToken) return pendingRefresh.request

  const current = getAuthenticatedSession()
  if (current?.refreshToken !== session.refreshToken) return Promise.resolve(current ?? session)

  const request = refreshSession(session.refreshToken)
    .then((tokens) => {
      if (tokens.sessionId !== session.sessionId) throw new Error('La sesión recibida no coincide.')
      const refreshed = { ...session, ...tokens }
      return getAuthenticatedSession()?.refreshToken === session.refreshToken
        ? saveAuthenticatedSession(refreshed)
        : { ...refreshed, accessExpiresAt: Date.now() + refreshed.expiresIn * 1000 }
    })
    .catch((error: unknown) => {
      if (error instanceof ApiError && error.status === 401
        && getAuthenticatedSession()?.refreshToken === session.refreshToken) clearTemporarySession('expired')
      throw error
    })
    .finally(() => {
      if (pendingRefresh?.request === request) pendingRefresh = null
    })

  pendingRefresh = { sessionId: session.sessionId, token: session.refreshToken, request }
  return request
}

export async function closeAuthenticatedSession() {
  const current = getAuthenticatedSession()
  const pending = pendingRefresh?.sessionId === current?.sessionId ? pendingRefresh?.request : undefined
  clearTemporarySession()
  if (!current) return

  const session = pending ? await pending.catch(() => current) : current

  try {
    await logout(session.accessToken)
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401) throw error

    // An access token can expire before the refresh token. Renew once to revoke the session.
    const tokens = await refreshSession(session.refreshToken).catch((refreshError: unknown) => {
      if (refreshError instanceof ApiError && refreshError.status === 401) return null
      throw refreshError
    })
    if (tokens) await logout(tokens.accessToken)
  }
}

export function getOrCreateDeviceId() {
  const storedDeviceId = sessionStorage.getItem(STORAGE_KEYS.deviceId)
  if (storedDeviceId) return storedDeviceId

  const deviceId = crypto.randomUUID()
  sessionStorage.setItem(STORAGE_KEYS.deviceId, deviceId)
  return deviceId
}

export function saveTemporarySession(session: TemporarySession) {
  sessionStorage.setItem(STORAGE_KEYS.temporarySession, JSON.stringify(session))
}

export function getTemporarySession() {
  return getStored<TemporarySession>(STORAGE_KEYS.temporarySession)
}

export function clearTemporarySession(reason?: 'expired') {
  sessionStorage.removeItem(STORAGE_KEYS.authenticatedSession)
  sessionStorage.removeItem(STORAGE_KEYS.deviceId)
  sessionStorage.removeItem(STORAGE_KEYS.temporarySession)
  window.dispatchEvent(new CustomEvent(SESSION_EVENT, { detail: reason }))
}
