import { AuthCard } from '../../components/organisms/AuthCard/AuthCard'
import { InlineAlert } from '../../components/molecules/InlineAlert/InlineAlert'
import './AuthPage.css'

interface AuthPageProps {
  onLogin: () => void
  notice: string | null
}

export function AuthPage({ onLogin, notice }: AuthPageProps) {
  return (
    <main className="auth-page">
      <div className="auth-page__orb auth-page__orb--one" aria-hidden="true" />
      <div className="auth-page__orb auth-page__orb--two" aria-hidden="true" />
      {notice && <div className="auth-page__notice"><InlineAlert message={notice} /></div>}
      <AuthCard onLogin={onLogin} />
      <p className="auth-page__legal">Al continuar aceptas los términos de uso y la política de privacidad.</p>
    </main>
  )
}
