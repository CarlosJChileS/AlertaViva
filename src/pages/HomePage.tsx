import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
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
import { IncidentHeatLayer } from '@/components/reports/IncidentHeatLayer'
import { ManabiCategoryLegend, ManabiNewsLayer } from '@/components/reports/ManabiNewsLayer'
import { ManabiAidLayer } from '@/components/reports/ManabiAidPoints'
import { StatePanel } from '@/components/ui/StatePanel'
import '@/styles/home.css'
import { manabiCatalog } from '@/integrations/manabiCatalog'
import { usePublishedNews } from '@/integrations/news/usePublishedNews'

export function HomePage() {
  const published = usePublishedNews()
  const mapItems = useMemo(() => [...manabiCatalog, ...published], [published])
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
    <div className="page">
      <section className="page-hero home-hero" aria-labelledby="home-brand">
        <h1 id="home-brand" className="page-hero__brand">
          AlertaViva
        </h1>
        <p className="page-hero__lead">
          Daños, vías, crecidas y ayuda en un solo mapa de Manabí.
        </p>
        <div className="button-row home-hero__actions">
          <Link className="button button--secondary" to="/mapa">
            Explorar mapa
          </Link>
          <Link className="button button--primary" to="/reportar">
            Reportar ahora
          </Link>
          <Link className="button button--secondary" to="/ayuda">
            Seguir la ayuda
          </Link>
        </div>
        <dl className="home-hero__details" aria-label="Qué puedes verificar en AlertaViva">
          <div>
            <dt>Fuentes y fechas</dt>
            <dd>Quién informó cada afectación y con qué fecha de corte.</dd>
          </div>
          <div>
            <dt>Afectaciones viales</dt>
            <dd>Puntos reportados y trazados de referencia. Confirma el estado actual antes de circular.</dd>
          </div>
          <div>
            <dt>Seguimiento de ayuda</dt>
            <dd>Solicitudes, recursos comprometidos y entregas registradas.</dd>
          </div>
        </dl>
      </section>

      <div className="home-monitoring">
        <section className="section home-map" aria-labelledby="home-map-title">
          <div className="home-map__title">
            <h2 id="home-map-title" className="section__title">Incidentes recientes en el mapa</h2>
            <Link to="/mapa">Ver todas las capas del mapa</Link>
          </div>
          <div className="home-heat-controls">
            <label>
              <input type="checkbox" checked={showHeat} onChange={(event) => setShowHeat(event.target.checked)}
                aria-describedby={showHeat ? 'home-heat-description' : undefined} />
              Mapa de calor de reportes
            </label>
            {showHeat && <div className="home-heat-scale" aria-label="Escala de concentración">
              <span>Menor</span><span aria-hidden="true" className="home-heat-scale__gradient" /><span>Mayor</span>
            </div>}
          </div>
          <ReportMap reports={reports}>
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
        <div className="home-monitoring__sources">
          <OfficialAlerts />
          <WeatherPanel />
          <RainfallStatus />
        </div>
      </div>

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
