import { useId } from 'react'
import type { TextareaHTMLAttributes } from 'react'
import './TextAreaField.css'

interface TextAreaFieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string
  error?: string
}

export function TextAreaField({ label, id, error, ...props }: TextAreaFieldProps) {
  const generatedId = useId()
  const fieldId = id ?? generatedId

  return (
    <div className={`textarea-field ${error ? 'textarea-field--error' : ''}`}>
      <label htmlFor={fieldId}>{label}</label>
      <textarea id={fieldId} aria-invalid={Boolean(error)} aria-describedby={error ? `${fieldId}-error` : undefined} {...props} />
      {error && <span className="textarea-field__error" id={`${fieldId}-error`}>{error}</span>}
    </div>
  )
}
