import { useEffect, useState } from 'react'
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
import { ManabiCategoryLegend, ManabiNewsLayer } from '@/components/reports/ManabiNewsLayer'
import { ManabiAidLayer } from '@/components/reports/ManabiAidPoints'
import { StatePanel } from '@/components/ui/StatePanel'
import { manabiNews } from '@/integrations/news/manabi'
import { manabiMonitoring } from '@/integrations/official/manabiMonitoring'

const mapItems = [...manabiNews, ...manabiMonitoring]

export function HomePage() {
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)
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
      <section className="page-hero" aria-labelledby="home-brand">
        <h1 id="home-brand" className="page-hero__brand">
          AlertaViva
        </h1>
        <p className="page-hero__lead">
          Daños, vías, crecidas y ayuda en un solo mapa de Manabí. Cada reporte de seguimiento muestra su fecha y su fuente.
        </p>
        <div className="button-row">
          <Link className="button button--primary" to="/reportar">
            Reportar ahora
          </Link>
          <Link className="button button--secondary" to="/mapa" style={{ background: 'rgba(243,239,230,0.12)', color: 'inherit', borderColor: 'rgba(243,239,230,0.35)' }}>
            Explorar mapa
          </Link>
          <Link className="button button--secondary" to="/ayuda" style={{ background: 'rgba(243,239,230,0.12)', color: 'inherit', borderColor: 'rgba(243,239,230,0.35)' }}>
            Encontrar ayuda
          </Link>
        </div>
      </section>

      <OfficialAlerts />

      <section className="section" aria-labelledby="home-map-title">
        <h2 id="home-map-title" className="section__title">Incidentes recientes en el mapa</h2>
        <ManabiCategoryLegend items={mapItems} />
        <ReportMap reports={reports}>
          <ManabiNewsLayer items={mapItems} focusRequest={0} />
          <ManabiAidLayer />
        </ReportMap>
        <p className="field__hint">
          El signo + indica un punto de ayuda reportado.{' '}
          <Link to="/mapa">Ver todas las capas del mapa</Link> · <Link to="/noticias">Leer noticias y ver fotos publicadas</Link>.
        </p>
        {lastUpdated && <p className="field__hint">
          Última consulta de reportes: <time dateTime={lastUpdated.toISOString()}>{lastUpdated.toLocaleString('es-EC', {
            dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Guayaquil',
          })}</time>.
        </p>}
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
      <WeatherPanel />
      <RainfallStatus />
    </div>
  )
}
