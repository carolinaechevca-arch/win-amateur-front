import { Icon } from '../../atoms/Icon/Icon'
import type { IconName } from '../../atoms/Icon/Icon'
import './InlineAlert.css'

interface InlineAlertProps {
  message: string
  onDismiss?: () => void
  variant?: 'error' | 'info' | 'success' | 'warning'
}

const variantIcons: Record<NonNullable<InlineAlertProps['variant']>, IconName> = {
  error: 'x',
  info: 'compass',
  success: 'check',
  warning: 'bell',
}

export function InlineAlert({ message, onDismiss, variant = 'error' }: InlineAlertProps) {
  return (
    <div className={`inline-alert inline-alert--${variant}`} role={variant === 'error' ? 'alert' : 'status'}>
      <span className="inline-alert__status" aria-hidden="true">
        <Icon name={variantIcons[variant]} size={14} />
      </span>
      <span className="inline-alert__message">{message}</span>
      {onDismiss && (
        <button className="inline-alert__dismiss" aria-label="Cerrar alerta" onClick={onDismiss} type="button">
          <Icon name="x" size={19} />
        </button>
      )}
    </div>
  )
}
