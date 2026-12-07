import { Icon } from '../../components/atoms/Icon/Icon'
import { TournamentWizard } from '../../components/organisms/TournamentWizard/TournamentWizard'
import { DashboardLayout } from '../../components/templates/DashboardLayout/DashboardLayout'
import { APP_ROUTES } from '../../config/constants'
import { getTemporarySession } from '../../services/sessionService'
import type { TemporarySession } from '../../types/session'
import { navigateTo } from '../../utils/navigation'
import './CreateTournamentPage.css'

const fallbackSession: TemporarySession = { firstName: 'Jugador', email: '', username: 'usuario' }

export function CreateTournamentPage({ onLogout }: { onLogout: () => Promise<void> }) {
  const session = getTemporarySession() ?? fallbackSession

  return (
    <DashboardLayout session={session} onLogout={onLogout}>
      <div className="create-tournament-page">
        <header className="create-tournament-page__header">
          <button type="button" onClick={() => navigateTo(APP_ROUTES.dashboard)}><Icon name="arrow-right" size={18} />Volver al inicio</button>
          <span>Centro de torneos</span>
          <h1>Crea una competencia a tu medida</h1>
          <p>Define la estructura inicial. El torneo quedará en preparación para que puedas completarlo antes de publicarlo.</p>
        </header>
        <TournamentWizard />
      </div>
    </DashboardLayout>
  )
}
