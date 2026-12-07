import { Icon } from '../../atoms/Icon/Icon'
import './WizardStepper.css'

interface WizardStep { label: string; description: string }
interface WizardStepperProps { currentStep: number; onStepChange: (step: number) => void; steps: readonly WizardStep[] }

export function WizardStepper({ currentStep, onStepChange, steps }: WizardStepperProps) {
  return (
    <nav className="wizard-stepper" aria-label="Pasos para crear el torneo">
      <ol>{steps.map((step, index) => {
        const completed = index < currentStep
        const active = index === currentStep
        return <li className={`${active ? 'wizard-stepper__item--active' : ''} ${completed ? 'wizard-stepper__item--completed' : ''}`} key={step.label}><button type="button" disabled={index > currentStep} onClick={() => onStepChange(index)}><span>{completed ? <Icon name="check" size={16} /> : index + 1}</span><span><strong>{step.label}</strong><small>{step.description}</small></span></button></li>
      })}</ol>
    </nav>
  )
}
