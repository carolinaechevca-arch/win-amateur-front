import type { TemporarySession } from '../../../types/session'
import { Icon } from '../../atoms/Icon/Icon'
import './AppHeader.css'

interface AppHeaderProps {
  session: TemporarySession
  onLogout: () => Promise<void>
}

export function AppHeader({ session, onLogout }: AppHeaderProps) {
  const initial = session.firstName.charAt(0).toUpperCase()

  return (
    <header className="app-header">
      <label className="app-header__search">
        <Icon name="search" size={17} /><span className="sr-only">Buscar</span>
        <input type="search" placeholder="Buscar torneo por nombre o código" />
      </label>
      <div className="app-header__account">
        <div className="app-header__profile" aria-label={`Perfil de ${session.firstName}`} title={`@${session.username}`}>
          <span>{initial}</span>
        </div>
        <button className="app-header__logout" type="button" aria-label="Cerrar sesión" title="Cerrar sesión" onClick={onLogout}>
          <Icon name="logout" size={19} />
        </button>
      </div>
    </header>
  )
}
