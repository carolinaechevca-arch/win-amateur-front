import { useEffect, useState } from 'react'
import { SESSION_REFRESH_LEAD_MS } from '../config/constants'
import { refreshAuthenticatedSession } from '../services/sessionService'
import type { AuthenticatedSession } from '../types/session'

export function useSessionRenewal(session: AuthenticatedSession | null) {
  const [failedToken, setFailedToken] = useState<string | null>(null)
  const [expiredToken, setExpiredToken] = useState<string | null>(null)
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    if (!session) return

    const lead = Math.min(SESSION_REFRESH_LEAD_MS, session.expiresIn * 500)
    const dueAt = session.accessExpiresAt - lead
    let timer: number | undefined
    let cancelled = false
    let awaitingRefresh = false
    let retryAt = dueAt

    const refresh = () => {
      if (awaitingRefresh) return
      window.clearTimeout(timer)
      awaitingRefresh = true
      if (Date.now() >= session.accessExpiresAt) setExpiredToken(session.accessToken)

      void refreshAuthenticatedSession(session)
        .catch(() => {
          if (cancelled) return
          setFailedToken(session.refreshToken)
          if (Date.now() < session.accessExpiresAt) {
            retryAt = session.accessExpiresAt
            schedule()
          }
        })
        .finally(() => {
          awaitingRefresh = false
        })
    }

    const schedule = () => {
      window.clearTimeout(timer)
      if (document.visibilityState === 'visible') {
        timer = window.setTimeout(refresh, Math.max(0, retryAt - Date.now()))
      }
    }

    schedule()
    document.addEventListener('visibilitychange', schedule)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', schedule)
    }
  }, [retryCount, session])

  return {
    failed: Boolean(session && failedToken === session.refreshToken),
    expired: Boolean(session && expiredToken === session.accessToken),
    retry: () => {
      setFailedToken(null)
      setRetryCount((count) => count + 1)
    },
  }
}
