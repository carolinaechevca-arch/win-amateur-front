import { AuthCard } from '../../components/organisms/AuthCard/AuthCard'
import { InlineAlert } from '../../components/molecules/InlineAlert/InlineAlert'
import './AuthPage.css'

interface AuthPageProps {
  onLogin: () => void
  onActivation: (email: string, sentAtRegistration: boolean) => void
  initialEmail: string
  notice: AuthNotice | null
}

export type AuthNotice = { message: string; variant: 'success' | 'warning' }

export function AuthPage({ onLogin, onActivation, initialEmail, notice }: AuthPageProps) {
  return (
    <main className="auth-page">
      <div className="auth-page__orb auth-page__orb--one" aria-hidden="true" />
      <div className="auth-page__orb auth-page__orb--two" aria-hidden="true" />
      {notice && <div className="auth-page__notice"><InlineAlert message={notice.message} variant={notice.variant} /></div>}
      <AuthCard onLogin={onLogin} onActivation={onActivation} initialEmail={initialEmail} />
      <p className="auth-page__legal">Al continuar aceptas los términos de uso y la política de privacidad.</p>
    </main>
  )
}
