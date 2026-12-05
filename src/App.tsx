import { useEffect, useRef, useState } from 'react'
import { Button } from './components/atoms/Button/Button'
import { InlineAlert } from './components/molecules/InlineAlert/InlineAlert'
import { APP_ROUTES } from './config/constants'
import { useSessionRenewal } from './hooks/useSessionRenewal'
import { AuthPage } from './pages/AuthPage/AuthPage'
import { DashboardPage } from './pages/DashboardPage/DashboardPage'
import { SESSION_EVENT, closeAuthenticatedSession, getAuthenticatedSession } from './services/sessionService'
import { NAVIGATION_EVENT, navigateTo } from './utils/navigation'

function readBrowserSession() {
  return { session: getAuthenticatedSession(), checkedAt: Date.now() }
}

function App() {
  const [pathname, setPathname] = useState(window.location.pathname)
  const [{ session, checkedAt }, setBrowserSession] = useState(readBrowserSession)
  const returnTo = useRef<string>(APP_ROUTES.dashboard)
  const [notice, setNotice] = useState<string | null>(null)
  const isPrivate = pathname === APP_ROUTES.dashboard || pathname.startsWith(`${APP_ROUTES.dashboard}/`)
  const renewal = useSessionRenewal(isPrivate ? session : null)

  useEffect(() => {
    const handleNavigation = () => setPathname(window.location.pathname)
    const handleSession = () => setBrowserSession(readBrowserSession())
    window.addEventListener('popstate', handleNavigation)
    window.addEventListener(NAVIGATION_EVENT, handleNavigation)
    window.addEventListener(SESSION_EVENT, handleSession)

    return () => {
      window.removeEventListener('popstate', handleNavigation)
      window.removeEventListener(NAVIGATION_EVENT, handleNavigation)
      window.removeEventListener(SESSION_EVENT, handleSession)
    }
  }, [])

  useEffect(() => {
    document.title = isPrivate && session ? 'Inicio | Win Amateur' : 'Acceso | Win Amateur'

    if (isPrivate && !session) {
      returnTo.current = pathname
      navigateTo(APP_ROUTES.auth, { replace: true })
    }
  }, [isPrivate, pathname, session])

  const handleLogin = () => {
    setNotice(null)
    navigateTo(returnTo.current, { replace: true })
  }

  const handleLogout = async () => {
    returnTo.current = APP_ROUTES.dashboard
    setNotice(null)
    navigateTo(APP_ROUTES.auth, { replace: true })

    try {
      await closeAuthenticatedSession()
    } catch {
      if (!getAuthenticatedSession()) setNotice('La sesión se cerró en este navegador. No pudimos confirmar el cierre en el servidor.')
    }
  }

  if (isPrivate && session) {
    if (!renewal.expired && session.accessExpiresAt > checkedAt) return <DashboardPage onLogout={handleLogout} />

    return (
      <main className="auth-page">
        <div className="auth-page__status">
          <h1>Tu sesión</h1>
          {renewal.failed ? (
            <>
              <InlineAlert message="No pudimos renovar la sesión. Comprueba tu conexión." />
              <Button type="button" onClick={renewal.retry}>Reintentar</Button>
              <Button type="button" variant="outline" onClick={handleLogout}>Cerrar sesión</Button>
            </>
          ) : <p role="status">Renovando tu sesión…</p>}
        </div>
      </main>
    )
  }

  return <AuthPage onLogin={handleLogin} notice={notice} />
}

export default App
