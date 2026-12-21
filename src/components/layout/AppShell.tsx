import { Suspense, useEffect, useRef } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  CircleHelp,
  ClipboardCheck,
  Home,
  Map,
  Newspaper,
  ShieldAlert,
  UserRound,
} from 'lucide-react'
import { StatePanel } from '@/components/ui/StatePanel'
import { ThemeControl } from './ThemeControl'
import { InstallButton } from './InstallButton'
import '@/styles/news.css'

const links = [
  { to: '/', label: 'Inicio', icon: Home },
  { to: '/mapa', label: 'Mapa', icon: Map },
  { to: '/noticias', label: 'Noticias', icon: Newspaper },
  { to: '/reportar', label: 'Reportar', icon: ShieldAlert },
  { to: '/ayuda', label: 'Ayuda', icon: CircleHelp },
  { to: '/perfil', label: 'Perfil', icon: UserRound },
  { to: '/gestion', label: 'Gestión', icon: ClipboardCheck },
] as const

type AppShellProps = {
  online: boolean
  canModerate: boolean
  demoSession: boolean
}

function NavItems({ canModerate }: { canModerate: boolean }) {
  return (
    <>
      {links.filter(({ to }) => to !== '/gestion' || canModerate).map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={`app-nav-link${to === '/reportar' ? ' app-nav-link--report' : ''}`}
          aria-label={label}
        >
          <Icon aria-hidden="true" focusable="false" />
          <span>{label}</span>
        </NavLink>
      ))}
    </>
  )
}

export function AppShell({ online, canModerate, demoSession }: AppShellProps) {
  const mainRef = useRef<HTMLElement>(null)
  const { pathname } = useLocation()
  const previousPath = useRef(pathname)
  useEffect(() => {
    if (previousPath.current === pathname) return
    previousPath.current = pathname
    mainRef.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  return (
    <div className="app-shell">
      <a className="skip-link" href="#contenido-principal">Ir al contenido</a>
      <header className="app-header">
        <NavLink className="app-brand" to="/" aria-label="AlertaViva, inicio">
          <img src="/icons/alertaviva.svg" width="32" height="32" className="app-brand__icon" alt="" />
          <span className="app-brand__mark">AlertaViva</span>
          <span className="app-brand__tag">Ecuador</span>
        </NavLink>
        <div className="header-actions">
          <InstallButton compact />
          <ThemeControl />
          <NavLink className="header-news-link" to="/noticias">
            <Newspaper size={16} aria-hidden="true" />
            Noticias
          </NavLink>
          <span className="app-header__status" data-online={online} role="status">
            {!online ? 'Sin conexión' : 'En línea'}
          </span>
        </div>
      </header>

      <div className="app-body">
        <nav className="app-sidebar" aria-label="Navegación principal">
          <NavItems canModerate={canModerate} />
        </nav>

        <main className="app-main" id="contenido-principal" tabIndex={-1} ref={mainRef}>
          {demoSession && <p className="demo-banner" role="status"><strong>Modo demostración.</strong> Tus acciones se registran en un entorno separado de los reportes reales.</p>}
          <Suspense fallback={<StatePanel kind="loading" title="Cargando página" />}>
            <Outlet />
          </Suspense>
          <footer className="app-footer">
            AlertaViva es una plataforma independiente de información y participación ciudadana. No sustituye los sistemas oficiales de emergencia. Los reportes ciudadanos pueden contener información no verificada y los pronósticos están sujetos a incertidumbre. Ante una emergencia en Ecuador, comunícate con el <a href="tel:911">ECU 911</a>.
          </footer>
        </main>
      </div>

      <nav className="app-bottom-nav" aria-label="Navegación móvil" data-moderator={canModerate}>
        <NavItems canModerate={canModerate} />
      </nav>
    </div>
  )
}
