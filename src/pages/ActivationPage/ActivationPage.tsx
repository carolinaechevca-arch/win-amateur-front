import { useState } from 'react'
import type { FormEvent, MouseEvent } from 'react'
import { Brand } from '../../components/atoms/Brand/Brand'
import { Button } from '../../components/atoms/Button/Button'
import { TextField } from '../../components/atoms/TextField/TextField'
import { InlineAlert } from '../../components/molecules/InlineAlert/InlineAlert'
import { FORM_CONSTRAINTS, VALIDATION_PATTERNS } from '../../config/constants'
import { confirmAccountActivation, requestActivationCode } from '../../services/activationService'
import { ApiError } from '../../services/apiClient'
import './ActivationPage.css'

interface ActivationPageProps {
  initialEmail: string
  sentAtRegistration: boolean
  onConfirmed: (email: string) => void
  onCancel: (email: string) => void
}

type ActivationFeedback = { message: string; variant: 'error' | 'info' }

function activationErrorMessage(error: unknown, fallback: string) {
  if (error instanceof ApiError) {
    if (error.code === 'INVALID_ACTIVATION_CODE') return 'El código no es válido. Revisa el último correo o solicita otro código.'
    if (error.code === 'VALIDATION_ERROR') return 'Revisa el correo y el código ingresados.'
    if (error.status === 404 || error.status === 405) return 'La activación por correo no está disponible en este momento.'
  }

  return fallback
}

export function ActivationPage({ initialEmail, sentAtRegistration, onConfirmed, onCancel }: ActivationPageProps) {
  const [email, setEmail] = useState(initialEmail)
  const [code, setCode] = useState('')
  const [operation, setOperation] = useState<'confirming' | 'resending' | null>(null)
  const [feedback, setFeedback] = useState<ActivationFeedback | null>(null)

  const handleConfirm = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (operation) return

    const address = email.trim().toLowerCase()
    setOperation('confirming')
    setFeedback(null)
    try {
      await confirmAccountActivation(address, code)
      onConfirmed(address)
    } catch (error) {
      setFeedback({ message: activationErrorMessage(error, 'No pudimos confirmar el código. Intenta nuevamente.'), variant: 'error' })
    } finally {
      setOperation(null)
    }
  }

  const handleResend = async (event: MouseEvent<HTMLButtonElement>) => {
    const emailField = event.currentTarget.form?.elements.namedItem('email')
    if (operation || !(emailField instanceof HTMLInputElement) || !emailField.reportValidity()) return

    setOperation('resending')
    setFeedback(null)
    try {
      await requestActivationCode(email.trim().toLowerCase())
      setFeedback({
        message: 'Si tu cuenta está pendiente y el reenvío está disponible, recibirás un código en tu correo.',
        variant: 'info',
      })
    } catch (error) {
      setFeedback({ message: activationErrorMessage(error, 'No pudimos solicitar otro código. Intenta nuevamente.'), variant: 'error' })
    } finally {
      setOperation(null)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-page__status activation-page" aria-labelledby="activation-title">
        <Brand />
        <div className="activation-page__intro">
          <h1 id="activation-title">Verifica tu correo</h1>
          <p>{sentAtRegistration ? 'Busca el código de seis dígitos que enviamos a tu correo.' : 'Ingresa el código de seis dígitos. Puedes solicitar otro si lo necesitas.'}</p>
        </div>

        <form className="activation-page__form" onSubmit={handleConfirm}>
          <TextField label="Correo electrónico" name="email" type="email" autoComplete="email"
            value={email} onChange={(event) => setEmail(event.target.value)}
            maxLength={FORM_CONSTRAINTS.emailMaxLength} disabled={operation !== null} required />
          <TextField label="Código de activación" name="code" type="text" autoComplete="one-time-code"
            inputMode="numeric" pattern={VALIDATION_PATTERNS.activationCode} placeholder="000000"
            value={code} onChange={(event) => setCode(event.target.value)}
            maxLength={FORM_CONSTRAINTS.activationCodeLength} disabled={operation !== null} required />
          {feedback && <InlineAlert message={feedback.message} variant={feedback.variant} />}
          <Button type="submit" fullWidth disabled={operation !== null}>
            {operation === 'confirming' ? 'Verificando…' : 'Activar mi cuenta'}
          </Button>
          <Button type="button" variant="outline" fullWidth disabled={operation !== null} onClick={handleResend}>
            {operation === 'resending' ? 'Solicitando…' : 'Reenviar código'}
          </Button>
        </form>

        <button className="activation-page__cancel" type="button" disabled={operation !== null} onClick={() => onCancel(email.trim())}>
          Volver al inicio de sesión
        </button>
      </section>
    </main>
  )
}
