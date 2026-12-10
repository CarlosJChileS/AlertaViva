import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  listReports,
  subscribeReports,
  type Report,
} from '@/lib/alertaviva'
import { WeatherPanel } from '@/integrations/weather/WeatherPanel'
import { ReportList } from '@/components/reports/ReportList'
import { StatePanel } from '@/components/ui/StatePanel'

export function HomePage() {
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [offline, setOffline] = useState(!navigator.onLine)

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
        if (!cancelled) setReports(data.slice(0, 6))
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
          Confianza ciudadana para reportar inundaciones, coordinar ayuda y proteger
          barrios en Ecuador.
        </p>
        <div className="button-row">
          <Link className="button button--primary" to="/reportar">
            Reportar ahora
          </Link>
          <Link className="button button--secondary" to="/mapa" style={{ background: 'rgba(243,239,230,0.12)', color: 'inherit', borderColor: 'rgba(243,239,230,0.35)' }}>
            Ver mapa
          </Link>
        </div>
      </section>

      <WeatherPanel />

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
