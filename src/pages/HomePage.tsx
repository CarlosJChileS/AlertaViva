import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDownRight, ArrowRight, CloudRain, Crosshair, HandHeart, House, MapPin, PackageOpen, Phone } from 'lucide-react'
import {
  listReports,
  subscribeReports,
  type Report,
} from '@/lib/alertaviva'
import { WeatherPanel } from '@/integrations/weather/WeatherPanel'
import { OfficialAlerts } from '@/integrations/official/OfficialAlerts'
import { RainfallStatus } from '@/integrations/official/RainfallStatus'
import { ReportList } from '@/components/reports/ReportList'
import { ReportMap } from '@/components/reports/ReportMap'
import { DeviceLocationMarker } from '@/components/reports/DeviceLocationMarker'
import { IncidentHeatLayer, IncidentHeatLegend } from '@/components/reports/IncidentHeatLayer'
import { ManabiCategoryLegend, ManabiNewsLayer } from '@/components/reports/ManabiNewsLayer'
import { ManabiAidLayer } from '@/components/reports/ManabiAidPoints'
import { StatePanel } from '@/components/ui/StatePanel'
import '@/styles/home.css'
import { manabiCatalog } from '@/integrations/manabiCatalog'
import { usePublishedNews } from '@/integrations/news/usePublishedNews'
import { manabiAidPoints } from '@/integrations/official/manabiAid'
import { useDeviceLocation } from '@/integrations/useDeviceLocation'

const dateLabel = new Intl.DateTimeFormat('es-EC', { day: 'numeric', month: 'short', timeZone: 'America/Guayaquil' })
const priorityShelters = manabiAidPoints.filter(point => point.kind === 'shelter' && !point.evacuated).slice(0, 3)
const helpLinks = [
  { title: 'Encontrar refugio', description: 'Ubicación y estado reportado', to: '/ayuda?tipo=shelter#puntos-de-ayuda', Icon: House },
  { title: 'Qué hace falta', description: 'Pedidos y ayuda entregada', to: '/ayuda#ayuda-distribucion', Icon: HandHeart },
  { title: 'Dónde donar', description: 'Insumos, puntos y horarios', to: '/ayuda?tipo=donation#puntos-de-ayuda', Icon: PackageOpen },
]

export function HomePage() {
  const published = usePublishedNews()
  const { position, locating, locationError, locate, removeLocation } = useDeviceLocation()
  const mapItems = useMemo(() => [...manabiCatalog, ...published], [published])
  const recentUpdates = mapItems
    .filter(item => ['flood', 'overflow', 'road', 'landslide'].includes(item.category) || item.aidReceived?.length)
    .sort((left, right) => Date.parse(right.publishedAt) - Date.parse(left.publishedAt))
    .slice(0, 5)
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)
  const [showHeat, setShowHeat] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [offline, setOffline] = useState(!navigator.onLine)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  useEffect(() => {
    const syncOnline = () => setOffline(!navigator.onLine)
    window.addEventListener('online', syncOnline)
    window.addEventListener('offline', syncOnline)
    return () => {
      window.removeEventListener('online', syncOnline)
      window.removeEventListener('offline', syncOnline)
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const data = await listReports()
        if (!cancelled) {
          setReports(data.filter(report => report.status !== 'rejected').slice(0, 6))
          setLastUpdated(new Date())
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'No se pudieron cargar los reportes.')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    const unsubscribe = subscribeReports(() => {
      void load()
    })

    return () => {
      cancelled = true
      unsubscribe()
    }
  }, [])

  return (
    <div className="page home-page">
      <section className="home-hero" aria-labelledby="home-brand">
        <div className="home-hero__content">
          <p className="home-hero__location"><MapPin size={16} aria-hidden="true" /> Ecuador</p>
          <h1 id="home-brand">Inundaciones y emergencias en Ecuador</h1>
          <p>Busca alertas por provincia, ubica refugios y consulta qué ayuda necesita cada comunidad.</p>
          <div className="button-row home-hero__actions">
            <Link className="button home-hero__primary" to="/mapa?provincia=ecuador">Explorar Ecuador <ArrowRight size={17} aria-hidden="true" /></Link>
            <Link className="button button--secondary" to="/reportar">Reportar una afectación</Link>
          </div>
        </div>
        <a className="home-hero__emergency" href="tel:911">
          <Phone size={19} aria-hidden="true" />
          <span><span>Emergencias</span><strong>911</strong></span>
          <ArrowDownRight size={19} aria-hidden="true" />
        </a>
      </section>

      <nav className="home-quick-links" aria-label="Encontrar ayuda">
        {helpLinks.map(({ title, description, to, Icon }) => (
          <Link key={to} to={to}>
            <span className="home-quick-links__icon"><Icon size={22} aria-hidden="true" /></span>
            <span><strong>{title}</strong><span>{description}</span></span>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        ))}
      </nav>

      <div className="home-monitoring">
        <section className="section home-map" aria-labelledby="home-map-title">
          <div className="home-map__title">
            <h2 id="home-map-title" className="section__title">Incidentes recientes en el mapa</h2>
            <Link to="/mapa">Ver todas las capas del mapa</Link>
          </div>
          <div className="button-row" role="group" aria-label="Ubicación en el mapa de Inicio">
            <button type="button" className="button button--secondary" disabled={locating} onClick={() => locate()}>
              <Crosshair size={17} aria-hidden="true" /> {locating ? 'Buscando ubicación…' : position ? 'Centrar en mi ubicación' : 'Usar mi ubicación'}
            </button>
            {position && <button type="button" className="button button--secondary" disabled={locating} onClick={removeLocation}>Quitar mi ubicación</button>}
          </div>
          {locationError && <p className="field__hint" role="status">{locationError}</p>}
          {position && <p className="field__hint" role="status">El punto azul indica tu ubicación en esta vista.</p>}
          <div className="home-heat-controls">
            <label>
              <input type="checkbox" checked={showHeat} onChange={(event) => setShowHeat(event.target.checked)}
                aria-describedby={showHeat ? 'home-heat-description' : undefined} />
              Mapa de calor de reportes
            </label>
            {showHeat && <IncidentHeatLegend />}
          </div>
          <ReportMap reports={reports}>
            {position && <DeviceLocationMarker position={position} center />}
            {showHeat && <IncidentHeatLayer items={mapItems} reports={reports} />}
            <ManabiNewsLayer items={mapItems} focusRequest={0} />
            <ManabiAidLayer />
          </ReportMap>
          {showHeat && <p className="field__hint" id="home-heat-description">
            Concentración de publicaciones sobre lluvias y afectaciones con ubicación aproximada. No indica riesgo ni pronóstico de inundación.
          </p>}
          <ManabiCategoryLegend items={mapItems} showAid />
          <Link className="button button--secondary home-map__news" to="/noticias">Leer noticias y ver fotos publicadas</Link>
          {lastUpdated && <p className="field__hint">
            Última consulta de reportes: <time dateTime={lastUpdated.toISOString()}>{lastUpdated.toLocaleString('es-EC', {
              dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Guayaquil',
            })}</time>.
          </p>}
        </section>
        <div className="home-monitoring__aside">
          <section className="home-card" aria-labelledby="home-shelters-title">
            <h2 id="home-shelters-title"><House size={20} aria-hidden="true" /> Refugios en Manta</h2>
            <p>Confirma recepción y cupo antes de salir.</p>
            <ul className="home-card__list">
              {priorityShelters.map(point => (
                <li key={point.id}>
                  <Link to={`/mapa?ayuda=${point.id}`}>
                    <span><strong>{point.name}</strong><small>{point.location}</small></span>
                    <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
            <Link className="home-card__detail" to="/ayuda?tipo=shelter#puntos-de-ayuda">Consultar todos los refugios <ArrowRight size={16} aria-hidden="true" /></Link>
          </section>
          <section className="home-card" aria-labelledby="home-updates-title">
            <h2 id="home-updates-title"><CloudRain size={20} aria-hidden="true" /> Últimas actualizaciones</h2>
            <ul className="home-card__list">
              {recentUpdates.map(item => (
                <li key={item.id}>
                  <Link to={`/mapa?incidente=${encodeURIComponent(item.id)}`}>
                    <span><small>{item.canton} · <time dateTime={item.publishedAt}>{dateLabel.format(new Date(`${item.publishedAt.slice(0, 10)}T12:00:00-05:00`))}</time></small><strong>{item.title}</strong></span>
                    <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <section className="section" aria-labelledby="home-weather-title">
        <h2 id="home-weather-title" className="section__title">Alertas y pronóstico</h2>
        <div className="home-monitoring__sources">
          <OfficialAlerts />
          <WeatherPanel />
          <RainfallStatus />
        </div>
      </section>

      <section className="section" aria-labelledby="home-reports-title">
        <div className="stack">
          <h2 id="home-reports-title" className="section__title">
            Reportes recientes
          </h2>
          <p className="section__subtitle">
            Resumen de las últimas alertas comunitarias. Confirma lo que veas en tu zona.
          </p>
        </div>

        {offline && reports.length === 0 ? (
          <StatePanel
            kind="offline"
            title="Sin conexión"
            description="Cuando vuelvas a estar en línea, actualizaremos el resumen de alertas."
          />
        ) : (
          <ReportList
            reports={reports}
            loading={loading}
            error={error}
            offline={offline}
            emptyTitle="Aún no hay alertas recientes"
            emptyDescription="Sé la primera persona en reportar una situación en tu comunidad."
          />
        )}
      </section>
    </div>
  )
}
