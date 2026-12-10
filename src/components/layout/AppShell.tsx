import { NavLink, Outlet } from 'react-router-dom'
import {
  CircleHelp,
  ClipboardCheck,
  Home,
  Map,
  ShieldAlert,
  UserRound,
} from 'lucide-react'

const links = [
  { to: '/', label: 'Inicio', icon: Home },
  { to: '/mapa', label: 'Mapa', icon: Map },
  { to: '/reportar', label: 'Reportar', icon: ShieldAlert },
  { to: '/ayuda', label: 'Ayuda', icon: CircleHelp },
  { to: '/perfil', label: 'Perfil', icon: UserRound },
  { to: '/gestion', label: 'Gestión', icon: ClipboardCheck },
] as const

type AppShellProps = {
  online: boolean
  userLabel?: string | null
}

function NavItems() {
  return (
    <>
      {links.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className="app-nav-link"
          aria-label={label}
        >
          <Icon aria-hidden="true" focusable="false" />
          <span>{label}</span>
        </NavLink>
      ))}
    </>
  )
}

export function AppShell({ online, userLabel }: AppShellProps) {
  return (
    <div className="app-shell">
      <header className="app-header">
        <a className="app-brand" href="/">
          <span className="app-brand__mark">AlertaViva</span>
          <span className="app-brand__tag">Ecuador</span>
        </a>
        <p className="app-header__status" aria-live="polite">
          {!online ? 'Sin conexión' : userLabel ? userLabel : 'Ciudadanía conectada'}
        </p>
      </header>

      <div className="app-body">
        <nav className="app-sidebar" aria-label="Navegación principal">
          <NavItems />
        </nav>

        <main className="app-main" id="contenido-principal">
          <Outlet />
        </main>
      </div>

      <nav className="app-bottom-nav" aria-label="Navegación móvil">
        <NavItems />
      </nav>
    </div>
  )
}
