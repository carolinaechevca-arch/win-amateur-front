import { useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '../../atoms/Button/Button'
import { Icon } from '../../atoms/Icon/Icon'
import { SelectField } from '../../atoms/SelectField/SelectField'
import { TextAreaField } from '../../atoms/TextAreaField/TextAreaField'
import { TextField } from '../../atoms/TextField/TextField'
import { InlineAlert } from '../../molecules/InlineAlert/InlineAlert'
import { ToggleCard } from '../../molecules/ToggleCard/ToggleCard'
import { WizardStepper } from '../../molecules/WizardStepper/WizardStepper'
import { createMockTournament } from '../../../services/tournamentMockService'
import type { CompetitionFormat, MockTournament, TournamentDraft } from '../../../types/tournament'
import { APP_ROUTES } from '../../../config/constants'
import { navigateTo } from '../../../utils/navigation'
import './TournamentWizard.css'

const steps = [
  { label: 'Información', description: 'Identidad, fechas y privacidad' },
  { label: 'Participación', description: 'Equipos, plantillas y costos' },
  { label: 'Competencia', description: 'Formato, puntos y desempates' },
  { label: 'Reglas', description: 'Eventos, tarjetas y sanciones' },
  { label: 'Sede', description: 'Ubicación, cancha y reglamento' },
  { label: 'Revisión', description: 'Confirma antes de crear' },
] as const

const formatOptions = [
  { value: 'ROUND_ROBIN', label: 'Todos contra todos' },
  { value: 'GROUPS', label: 'Fase de grupos' },
  { value: 'KNOCKOUT', label: 'Eliminación directa' },
  { value: 'QUADRANGULAR', label: 'Cuadrangulares' },
] as const

const formatLabels: Record<CompetitionFormat, string> = Object.fromEntries(formatOptions.map((option) => [option.value, option.label])) as Record<CompetitionFormat, string>
const privacyOptions = [
  { value: 'PUBLIC', label: 'Público' },
  { value: 'PRIVATE', label: 'Privado' },
  { value: 'UNLISTED', label: 'No listado' },
] as const
const featureOptions = [
  { code: 'GOALS', title: 'Goles', description: 'Registro del marcador oficial.', locked: true },
  { code: 'CARDS', title: 'Tarjetas', description: 'Amarillas, rojas y sanciones.', locked: true },
  { code: 'LINEUPS', title: 'Alineaciones', description: 'Titulares, suplentes y formación.' },
  { code: 'SUBSTITUTIONS', title: 'Sustituciones', description: 'Cambios realizados durante el partido.' },
  { code: 'FOULS', title: 'Faltas', description: 'Conteo de infracciones por equipo.' },
  { code: 'CORNERS', title: 'Tiros de esquina', description: 'Estadística de córneres del encuentro.' },
  { code: 'OFFSIDES', title: 'Fueras de lugar', description: 'Registro de posiciones adelantadas.' },
  { code: 'BLUE_CARD', title: 'Tarjeta azul', description: 'Habilita esta tarjeta cuando aplique.' },
] as const

const tomorrow = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10)
const initialDraft: TournamentDraft = {
  name: '', description: '', sport: 'FOOTBALL', privacy: 'PUBLIC', startDate: '', estimatedEndDate: '',
  minTeams: 4, maxTeams: 16, minPlayersPerTeam: 7, maxPlayersPerTeam: 22, registrationFee: 0, currency: 'COP',
  format: 'ROUND_ROBIN', matchMode: 'SINGLE', groupCount: 4, qualifiersPerGroup: 2,
  pointsWin: 3, pointsDraw: 1, pointsLoss: 0,
  tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_FOR', 'FAIR_PLAY'],
  features: { GOALS: true, CARDS: true, LINEUPS: true, SUBSTITUTIONS: true, FOULS: false, CORNERS: false, OFFSIDES: false, BLUE_CARD: false },
  yellowCardFine: 0, redCardFine: 0, yellowCardThreshold: 3, suspensionMatches: 1,
  locationName: '', city: '', address: '', countryCode: 'CO', venueName: '', surfaceType: 'SYNTHETIC', regulationFileName: '',
}

type DraftKey = keyof TournamentDraft
type FormErrors = Record<string, string>

export function TournamentWizard() {
  const [currentStep, setCurrentStep] = useState(0)
  const [draft, setDraft] = useState<TournamentDraft>(initialDraft)
  const [errors, setErrors] = useState<FormErrors>({})
  const [createdTournament, setCreatedTournament] = useState<MockTournament | null>(null)

  const update = <Key extends DraftKey>(key: Key, value: TournamentDraft[Key]) => {
    setDraft((current) => ({ ...current, [key]: value }))
    setErrors((current) => {
      if (!current[key]) return current
      const next = { ...current }
      delete next[key]
      return next
    })
  }

  const validateStep = (step: number) => {
    const nextErrors: FormErrors = {}
    if (step === 0) {
      if (!draft.name.trim()) nextErrors.name = 'Escribe el nombre del torneo.'
      if (!draft.startDate) nextErrors.startDate = 'Selecciona la fecha de inicio.'
      if (draft.estimatedEndDate && draft.estimatedEndDate < draft.startDate) nextErrors.estimatedEndDate = 'La fecha final debe ser posterior al inicio.'
    }
    if (step === 1) {
      if (draft.minTeams < 2) nextErrors.minTeams = 'El mínimo es de 2 equipos.'
      if (draft.maxTeams < draft.minTeams) nextErrors.maxTeams = 'Debe ser igual o mayor que el mínimo.'
      if (draft.minPlayersPerTeam < 1) nextErrors.minPlayersPerTeam = 'Define al menos un jugador.'
      if (draft.maxPlayersPerTeam < draft.minPlayersPerTeam) nextErrors.maxPlayersPerTeam = 'Debe ser igual o mayor que el mínimo.'
      if (draft.registrationFee < 0) nextErrors.registrationFee = 'El valor no puede ser negativo.'
    }
    if (step === 2) {
      if (draft.pointsWin < 0) nextErrors.pointsWin = 'Los puntos no pueden ser negativos.'
      if (draft.pointsDraw < 0) nextErrors.pointsDraw = 'Los puntos no pueden ser negativos.'
      if (draft.pointsLoss < 0) nextErrors.pointsLoss = 'Los puntos no pueden ser negativos.'
      if ((draft.format === 'GROUPS' || draft.format === 'QUADRANGULAR') && draft.groupCount < 1) nextErrors.groupCount = 'Debe existir al menos un grupo.'
    }
    if (step === 4) {
      if (!draft.locationName.trim()) nextErrors.locationName = 'Escribe el nombre de la sede.'
      if (!draft.city.trim()) nextErrors.city = 'Escribe la ciudad.'
      if (!draft.venueName.trim()) nextErrors.venueName = 'Escribe el nombre de la cancha.'
    }
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleNext = () => {
    if (!validateStep(currentStep)) return
    setCurrentStep((step) => Math.min(step + 1, steps.length - 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (currentStep < steps.length - 1) {
      handleNext()
      return
    }
    setCreatedTournament(createMockTournament(draft))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const toggleFeature = (code: string, checked: boolean) => update('features', { ...draft.features, [code]: checked })

  if (createdTournament) return <TournamentCreated tournament={createdTournament} />

  return (
    <form className="tournament-wizard" noValidate onSubmit={handleSubmit}>
      <aside className="tournament-wizard__steps"><div><span>Configuración</span><h2>Tu torneo, paso a paso</h2><p>Podrás editar esta información antes de publicarlo.</p></div><WizardStepper currentStep={currentStep} onStepChange={(step) => { setCurrentStep(step); setErrors({}) }} steps={steps} /></aside>
      <section className="tournament-wizard__panel">
        <header><div><span>Paso {currentStep + 1} de {steps.length}</span><h2>{steps[currentStep].label}</h2><p>{steps[currentStep].description}</p></div><div className="tournament-wizard__progress" aria-label={`${Math.round(((currentStep + 1) / steps.length) * 100)}% completado`}><i style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }} /></div></header>
        <div className="tournament-wizard__body">
          {currentStep === 0 && <BasicStep draft={draft} errors={errors} update={update} />}
          {currentStep === 1 && <ParticipationStep draft={draft} errors={errors} update={update} />}
          {currentStep === 2 && <CompetitionStep draft={draft} errors={errors} update={update} />}
          {currentStep === 3 && <RulesStep draft={draft} update={update} toggleFeature={toggleFeature} />}
          {currentStep === 4 && <LocationStep draft={draft} errors={errors} update={update} />}
          {currentStep === 5 && <ReviewStep draft={draft} onEdit={setCurrentStep} />}
        </div>
        <footer>{currentStep > 0 ? <Button className="tournament-wizard__back" type="button" variant="outline" onClick={() => { setCurrentStep((step) => step - 1); setErrors({}) }}>Anterior</Button> : <button className="tournament-wizard__cancel" type="button" onClick={() => navigateTo(APP_ROUTES.dashboard)}>Cancelar</button>}<Button type="submit">{currentStep === steps.length - 1 ? 'Crear torneo mock' : 'Continuar'}<Icon name="arrow-right" size={17} /></Button></footer>
      </section>
    </form>
  )
}

interface StepProps { draft: TournamentDraft; errors: FormErrors; update: <Key extends DraftKey>(key: Key, value: TournamentDraft[Key]) => void }

function BasicStep({ draft, errors, update }: StepProps) {
  return <div className="wizard-form-grid"><TextField label="Nombre del torneo" name="name" value={draft.name} error={errors.name} maxLength={180} placeholder="Ej. Copa Barrio 2027" onChange={(event) => update('name', event.target.value)} /><SelectField label="Deporte" name="sport" value={draft.sport} options={[{ value: 'FOOTBALL', label: 'Fútbol' }]} onChange={(event) => update('sport', event.target.value)} /><TextAreaField className="wizard-form-grid__wide" label="Descripción pública (opcional)" name="description" value={draft.description} maxLength={600} placeholder="Cuenta qué hace especial a tu torneo..." onChange={(event) => update('description', event.target.value)} /><TextField label="Fecha de inicio" name="startDate" type="date" min={tomorrow} value={draft.startDate} error={errors.startDate} onChange={(event) => update('startDate', event.target.value)} /><TextField label="Finalización estimada (opcional)" name="estimatedEndDate" type="date" min={draft.startDate || tomorrow} value={draft.estimatedEndDate} error={errors.estimatedEndDate} onChange={(event) => update('estimatedEndDate', event.target.value)} /><SelectField label="Privacidad" name="privacy" value={draft.privacy} options={privacyOptions} onChange={(event) => update('privacy', event.target.value as TournamentDraft['privacy'])} /><div className="wizard-tip"><Icon name="shield" size={20} /><span><strong>{draft.privacy === 'PUBLIC' ? 'Visible para todos' : draft.privacy === 'PRIVATE' ? 'Solo participantes autorizados' : 'Visible únicamente mediante el código'}</strong><small>Podrás cambiar la visibilidad durante la preparación.</small></span></div></div>
}

function ParticipationStep({ draft, errors, update }: StepProps) {
  return <div className="wizard-form-grid"><TextField label="Mínimo de equipos" name="minTeams" type="number" min={2} value={draft.minTeams} error={errors.minTeams} onChange={(event) => update('minTeams', Number(event.target.value))} /><TextField label="Máximo de equipos" name="maxTeams" type="number" min={draft.minTeams} value={draft.maxTeams} error={errors.maxTeams} onChange={(event) => update('maxTeams', Number(event.target.value))} /><TextField label="Mínimo de jugadores por equipo" name="minPlayers" type="number" min={1} value={draft.minPlayersPerTeam} error={errors.minPlayersPerTeam} onChange={(event) => update('minPlayersPerTeam', Number(event.target.value))} /><TextField label="Máximo de jugadores por equipo" name="maxPlayers" type="number" min={draft.minPlayersPerTeam} value={draft.maxPlayersPerTeam} error={errors.maxPlayersPerTeam} onChange={(event) => update('maxPlayersPerTeam', Number(event.target.value))} /><TextField label="Inscripción por equipo" name="registrationFee" type="number" min={0} value={draft.registrationFee} error={errors.registrationFee} onChange={(event) => update('registrationFee', Number(event.target.value))} /><SelectField label="Moneda" name="currency" value={draft.currency} options={[{ value: 'COP', label: 'COP — Peso colombiano' }, { value: 'USD', label: 'USD — Dólar estadounidense' }, { value: 'EUR', label: 'EUR — Euro' }]} onChange={(event) => update('currency', event.target.value)} /><div className="wizard-summary-strip wizard-form-grid__wide"><span><strong>{draft.maxTeams}</strong> equipos como máximo</span><i /><span><strong>{draft.maxPlayersPerTeam}</strong> jugadores por plantilla</span><i /><span><strong>{draft.registrationFee.toLocaleString('es-CO')}</strong> {draft.currency} de inscripción</span></div></div>
}

function CompetitionStep({ draft, errors, update }: StepProps) {
  const grouped = draft.format === 'GROUPS' || draft.format === 'QUADRANGULAR'
  const tiebreakLabels: Record<string, string> = { POINTS: 'Mayor número de puntos', GOAL_DIFFERENCE: 'Diferencia de goles', GOALS_FOR: 'Goles anotados', FAIR_PLAY: 'Disciplina / juego limpio' }
  const moveTiebreaker = (index: number, offset: number) => {
    const target = index + offset
    if (target < 0 || target >= draft.tiebreakers.length) return
    const reordered = [...draft.tiebreakers]
    ;[reordered[index], reordered[target]] = [reordered[target], reordered[index]]
    update('tiebreakers', reordered)
  }
  return <div className="wizard-form-grid"><SelectField label="Formato de competición" name="format" value={draft.format} options={formatOptions} onChange={(event) => update('format', event.target.value as CompetitionFormat)} /><SelectField label="Modalidad de enfrentamientos" name="matchMode" value={draft.matchMode} options={[{ value: 'SINGLE', label: 'Partido único / ida única' }, { value: 'HOME_AWAY', label: 'Ida y vuelta' }]} onChange={(event) => update('matchMode', event.target.value as TournamentDraft['matchMode'])} />{grouped && <><TextField label="Cantidad de grupos" name="groupCount" type="number" min={1} value={draft.groupCount} error={errors.groupCount} onChange={(event) => update('groupCount', Number(event.target.value))} /><TextField label="Clasificados por grupo" name="qualifiersPerGroup" type="number" min={1} value={draft.qualifiersPerGroup} onChange={(event) => update('qualifiersPerGroup', Number(event.target.value))} /></>}<div className="wizard-subsection wizard-form-grid__wide"><header><h3>Sistema de puntuación</h3><p>Valores iniciales recomendados por Win Amateur.</p></header><div className="wizard-score-grid"><TextField label="Victoria" name="pointsWin" type="number" min={0} value={draft.pointsWin} error={errors.pointsWin} onChange={(event) => update('pointsWin', Number(event.target.value))} /><TextField label="Empate" name="pointsDraw" type="number" min={0} value={draft.pointsDraw} error={errors.pointsDraw} onChange={(event) => update('pointsDraw', Number(event.target.value))} /><TextField label="Derrota" name="pointsLoss" type="number" min={0} value={draft.pointsLoss} error={errors.pointsLoss} onChange={(event) => update('pointsLoss', Number(event.target.value))} /></div></div><div className="wizard-subsection wizard-form-grid__wide"><header><h3>Orden de desempate</h3><p>Organiza la prioridad con los controles de cada criterio.</p></header><div className="wizard-order">{draft.tiebreakers.map((criterion, index) => <span key={criterion}><b>{index + 1}</b><em>{tiebreakLabels[criterion]}</em><span><button type="button" aria-label={`Subir ${tiebreakLabels[criterion]}`} disabled={index === 0} onClick={() => moveTiebreaker(index, -1)}>↑</button><button type="button" aria-label={`Bajar ${tiebreakLabels[criterion]}`} disabled={index === draft.tiebreakers.length - 1} onClick={() => moveTiebreaker(index, 1)}>↓</button></span></span>)}</div></div></div>
}

interface RulesStepProps { draft: TournamentDraft; update: StepProps['update']; toggleFeature: (code: string, checked: boolean) => void }
function RulesStep({ draft, update, toggleFeature }: RulesStepProps) {
  return <div className="wizard-rules"><div className="wizard-toggle-grid">{featureOptions.map((feature) => <ToggleCard checked={Boolean(draft.features[feature.code])} description={feature.description} disabled={'locked' in feature && feature.locked} key={feature.code} name={feature.code} onChange={(checked) => toggleFeature(feature.code, checked)} title={feature.title} />)}</div><div className="wizard-subsection"><header><h3>Tarjetas y acumulaciones</h3><p>Configura multas y la suspensión automática por amarillas.</p></header><div className="wizard-form-grid"><TextField label="Multa tarjeta amarilla" type="number" min={0} value={draft.yellowCardFine} onChange={(event) => update('yellowCardFine', Number(event.target.value))} /><TextField label="Multa tarjeta roja" type="number" min={0} value={draft.redCardFine} onChange={(event) => update('redCardFine', Number(event.target.value))} /><TextField label="Amarillas para sanción" type="number" min={1} value={draft.yellowCardThreshold} onChange={(event) => update('yellowCardThreshold', Number(event.target.value))} /><TextField label="Partidos de suspensión" type="number" min={1} value={draft.suspensionMatches} onChange={(event) => update('suspensionMatches', Number(event.target.value))} /></div></div></div>
}

function LocationStep({ draft, errors, update }: StepProps) {
  return <div className="wizard-form-grid"><TextField label="Nombre de la sede" name="locationName" value={draft.locationName} error={errors.locationName} placeholder="Ej. Unidad Deportiva Norte" onChange={(event) => update('locationName', event.target.value)} /><TextField label="Ciudad" name="city" value={draft.city} error={errors.city} placeholder="Ej. Medellín" onChange={(event) => update('city', event.target.value)} /><TextField className="wizard-form-grid__wide" label="Dirección (opcional)" name="address" value={draft.address} placeholder="Calle, número o referencia" onChange={(event) => update('address', event.target.value)} /><TextField label="País" name="countryCode" value={draft.countryCode} maxLength={2} onChange={(event) => update('countryCode', event.target.value.toUpperCase())} /><TextField label="Nombre de la cancha" name="venueName" value={draft.venueName} error={errors.venueName} placeholder="Ej. Cancha sintética 1" onChange={(event) => update('venueName', event.target.value)} /><SelectField label="Superficie" name="surfaceType" value={draft.surfaceType} options={[{ value: 'SYNTHETIC', label: 'Césped sintético' }, { value: 'NATURAL', label: 'Césped natural' }, { value: 'HARD', label: 'Superficie dura' }, { value: 'INDOOR', label: 'Cancha cubierta' }]} onChange={(event) => update('surfaceType', event.target.value)} /><label className="wizard-file wizard-form-grid__wide"><span><Icon name="shield" size={23} /><span><strong>Reglamento oficial (PDF opcional)</strong><small>{draft.regulationFileName || 'Selecciona el documento que regirá la competición.'}</small></span></span><input type="file" accept="application/pdf" onChange={(event) => update('regulationFileName', event.target.files?.[0]?.name ?? '')} /><b>{draft.regulationFileName ? 'Cambiar archivo' : 'Seleccionar PDF'}</b></label></div>
}

function ReviewStep({ draft, onEdit }: { draft: TournamentDraft; onEdit: (step: number) => void }) {
  const enabledFeatures = featureOptions.filter((feature) => draft.features[feature.code]).map((feature) => feature.title)
  return <div className="wizard-review"><section className="wizard-review__hero"><span><Icon name="trophy" size={30} /></span><div><small>Se creará en estado Preparación</small><h3>{draft.name}</h3><p>{draft.description || 'Sin descripción pública.'}</p></div></section><ReviewBlock title="Información" onEdit={() => onEdit(0)} rows={[['Deporte', 'Fútbol'], ['Fechas', `${draft.startDate}${draft.estimatedEndDate ? ` — ${draft.estimatedEndDate}` : ''}`], ['Privacidad', privacyOptions.find((option) => option.value === draft.privacy)?.label ?? draft.privacy]]} /><ReviewBlock title="Participación" onEdit={() => onEdit(1)} rows={[['Equipos', `${draft.minTeams} a ${draft.maxTeams}`], ['Plantilla', `${draft.minPlayersPerTeam} a ${draft.maxPlayersPerTeam} jugadores`], ['Inscripción', `${draft.registrationFee.toLocaleString('es-CO')} ${draft.currency}`]]} /><ReviewBlock title="Competencia" onEdit={() => onEdit(2)} rows={[['Formato', formatLabels[draft.format]], ['Partidos', draft.matchMode === 'SINGLE' ? 'Partido único / ida única' : 'Ida y vuelta'], ['Puntuación', `${draft.pointsWin} victoria · ${draft.pointsDraw} empate · ${draft.pointsLoss} derrota`]]} /><ReviewBlock title="Reglas activas" onEdit={() => onEdit(3)} rows={[['Eventos', enabledFeatures.join(', ')], ['Acumulación', `${draft.yellowCardThreshold} amarillas → ${draft.suspensionMatches} partido(s)`]]} /><ReviewBlock title="Sede principal" onEdit={() => onEdit(4)} rows={[['Lugar', `${draft.locationName}, ${draft.city}`], ['Cancha', draft.venueName], ['Reglamento', draft.regulationFileName || 'Se cargará después']]} /><InlineAlert message="Este flujo es un mock de frontend. El torneo se guardará únicamente en la sesión de este navegador." variant="info" /></div>
}

function ReviewBlock({ title, rows, onEdit }: { title: string; rows: string[][]; onEdit: () => void }) {
  return <section className="wizard-review__block"><header><h3>{title}</h3><button type="button" onClick={onEdit}>Editar</button></header><dl>{rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></section>
}

function TournamentCreated({ tournament }: { tournament: MockTournament }) {
  return <section className="tournament-created"><div className="tournament-created__icon"><Icon name="check" size={34} /></div><span>Mock guardado correctamente</span><h1>Tu torneo está en preparación</h1><p>Ya tienes una base para continuar con equipos, calendario y personal operativo.</p><div className="tournament-created__code"><small>Código del torneo</small><strong>{tournament.code}</strong></div><div className="tournament-created__summary"><span><small>Formato</small><strong>{formatLabels[tournament.format]}</strong></span><span><small>Equipos</small><strong>Hasta {tournament.maxTeams}</strong></span><span><small>Sede</small><strong>{tournament.city}</strong></span></div><div className="tournament-created__actions"><Button type="button" variant="outline" className="tournament-wizard__back" onClick={() => navigateTo(APP_ROUTES.dashboard)}>Volver al inicio</Button><Button type="button" onClick={() => console.info('[Win Amateur] Torneo mock:', tournament)}>Continuar configuración<Icon name="arrow-right" size={17} /></Button></div></section>
}
