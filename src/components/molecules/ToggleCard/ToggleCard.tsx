import './ToggleCard.css'

interface ToggleCardProps {
  checked: boolean
  description: string
  disabled?: boolean
  name: string
  onChange: (checked: boolean) => void
  title: string
}

export function ToggleCard({ checked, description, disabled = false, name, onChange, title }: ToggleCardProps) {
  return (
    <label className={`toggle-card ${checked ? 'toggle-card--checked' : ''} ${disabled ? 'toggle-card--disabled' : ''}`}>
      <input checked={checked} disabled={disabled} name={name} onChange={(event) => onChange(event.target.checked)} type="checkbox" />
      <span className="toggle-card__copy"><strong>{title}</strong><small>{description}</small></span>
      <span className="toggle-card__switch" aria-hidden="true"><i /></span>
    </label>
  )
}
