import { useEffect, useRef, useState } from 'react'
import { Button } from './components/atoms/Button/Button'
import { InlineAlert } from './components/molecules/InlineAlert/InlineAlert'
import { APP_ROUTES } from './config/constants'
import { useSessionRenewal } from './hooks/useSessionRenewal'
import { ActivationPage } from './pages/ActivationPage/ActivationPage'
import { AuthPage } from './pages/AuthPage/AuthPage'
import type { AuthNotice } from './pages/AuthPage/AuthPage'
import { CreateTournamentPage } from './pages/CreateTournamentPage/CreateTournamentPage'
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
  const [notice, setNotice] = useState<AuthNotice | null>(null)
  const [authEmail, setAuthEmail] = useState('')
  const [activation, setActivation] = useState({ email: '', sentAtRegistration: false })
  const isPrivate = pathname === APP_ROUTES.dashboard || pathname.startsWith(`${APP_ROUTES.dashboard}/`)
  const isActivating = pathname === APP_ROUTES.activation
  const isCreatingTournament = pathname === APP_ROUTES.tournamentCreate
  const renewal = useSessionRenewal(isPrivate ? session : null)

  useEffect(() => {
    const handleNavigation = () => setPathname(window.location.pathname)
    const handleSession = (event: Event) => {
      setBrowserSession(readBrowserSession())
      if (event instanceof CustomEvent && event.detail === 'expired') {
        setNotice({ message: 'Tu sesión terminó. Inicia sesión de nuevo para continuar.', variant: 'warning' })
      }
    }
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
    document.title = isActivating ? 'Verifica tu correo | Win Amateur'
      : isPrivate && session
        ? `${isCreatingTournament ? 'Crear torneo' : 'Inicio'} | Win Amateur`
        : 'Acceso | Win Amateur'

    if (isPrivate && !session) {
      returnTo.current = pathname
      navigateTo(APP_ROUTES.auth, { replace: true })
    }
  }, [isActivating, isCreatingTournament, isPrivate, pathname, session])

  const handleLogin = () => {
    setNotice(null)
    navigateTo(returnTo.current, { replace: true })
  }

  const handleLogout = async () => {
    returnTo.current = APP_ROUTES.dashboard
    setAuthEmail('')
    setNotice(null)
    navigateTo(APP_ROUTES.auth, { replace: true })

    try {
      await closeAuthenticatedSession()
    } catch {
      if (!getAuthenticatedSession()) setNotice({
        message: 'La sesión se cerró en este navegador. No pudimos confirmar el cierre en el servidor.',
        variant: 'warning',
      })
    }
  }

  if (isPrivate && session) {
    if (!renewal.expired && session.accessExpiresAt > checkedAt) {
      return isCreatingTournament
        ? <CreateTournamentPage onLogout={handleLogout} />
        : <DashboardPage onLogout={handleLogout} />
    }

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

  const openActivation = (email: string, sentAtRegistration: boolean) => {
    setNotice(null)
    setActivation({ email, sentAtRegistration })
    navigateTo(APP_ROUTES.activation)
  }

  const returnToLogin = (email: string) => {
    setAuthEmail(email)
    navigateTo(APP_ROUTES.auth, { replace: true })
  }

  if (isActivating) {
    return <ActivationPage initialEmail={activation.email} sentAtRegistration={activation.sentAtRegistration}
      onCancel={returnToLogin} onConfirmed={(email) => {
        setNotice({ message: 'Tu cuenta está activa. Ya puedes iniciar sesión.', variant: 'success' })
        returnToLogin(email)
      }} />
  }

  return <AuthPage onLogin={handleLogin} onActivation={openActivation} initialEmail={authEmail} notice={notice} />
}

export default App
