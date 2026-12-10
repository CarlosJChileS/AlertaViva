import { useEffect, useMemo, useState } from 'react'
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet'
import L from 'leaflet'
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'
import {
  confirmReport,
  getSession,
  listMyConfirmations,
  listReports,
  subscribeReports,
  type Report,
} from '@/lib/alertaviva'
import { CategoryLabel } from '@/components/ui/CategoryLabel'
import { SeverityBadge } from '@/components/ui/SeverityBadge'
import { StatePanel } from '@/components/ui/StatePanel'
import { ReportList } from '@/components/reports/ReportList'

const defaultIcon = L.icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
})

L.Marker.prototype.options.icon = defaultIcon

const ecuadorCenter: [number, number] = [-1.8312, -78.1834]

export function MapPage() {
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [offline, setOffline] = useState(!navigator.onLine)
  const [signedIn, setSignedIn] = useState(false)
  const [confirmedIds, setConfirmedIds] = useState<Set<string>>(new Set())
  const [confirmingId, setConfirmingId] = useState<string | null>(null)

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
        const session = await getSession()
        if (!cancelled) setSignedIn(Boolean(session))

        const [data, mine] = await Promise.all([
          listReports(),
          session ? listMyConfirmations() : Promise.resolve([] as string[]),
        ])
        if (cancelled) return
        setReports(data)
        setConfirmedIds(new Set(mine))
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'No se pudo cargar el mapa de reportes.')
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

  const mappable = useMemo(
    () => reports.filter((report) => Number.isFinite(report.latitude) && Number.isFinite(report.longitude)),
    [reports],
  )

  async function handleConfirm(reportId: string) {
    setConfirmingId(reportId)
    setError(null)
    try {
      await confirmReport(reportId)
      setConfirmedIds((prev) => new Set(prev).add(reportId))
      setReports((prev) =>
        prev.map((report) =>
          report.id === reportId
            ? { ...report, confirmation_count: report.confirmation_count + 1 }
            : report,
        ),
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo confirmar el reporte.')
    } finally {
      setConfirmingId(null)
    }
  }

  return (
    <div className="page">
      <section className="section">
        <h1 className="section__title">Mapa de alertas</h1>
        <p className="section__subtitle">
          Visualiza reportes ciudadanos sobre inundaciones y riesgos en Ecuador.
        </p>
      </section>

      {offline && reports.length === 0 ? (
        <StatePanel
          kind="offline"
          title="Mapa no disponible sin conexión"
          description="Conéctate para ver la ubicación de las alertas activas."
        />
      ) : null}

      {loading && reports.length === 0 ? (
        <StatePanel
          kind="loading"
          title="Preparando mapa"
          description="Cargando reportes geolocalizados…"
        />
      ) : null}

      {error && reports.length === 0 ? (
        <StatePanel kind="error" title="No se pudo cargar el mapa" description={error} />
      ) : null}

      {!loading && !error && mappable.length === 0 && reports.length === 0 ? (
        <StatePanel
          kind="empty"
          title="Sin puntos en el mapa"
          description="Cuando existan reportes con ubicación, aparecerán aquí."
        />
      ) : null}

      {mappable.length > 0 ? (
        <div className="map-frame" role="region" aria-label="Mapa de reportes ciudadanos">
          <MapContainer
            center={ecuadorCenter}
            zoom={6}
            scrollWheelZoom
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {mappable.map((report) => (
              <Marker key={report.id} position={[report.latitude, report.longitude]}>
                <Popup>
                  <strong>
                    <CategoryLabel category={report.category} />
                  </strong>
                  <div style={{ marginTop: '0.35rem' }}>
                    <SeverityBadge severity={report.severity} />
                  </div>
                  <p style={{ margin: '0.5rem 0 0' }}>{report.description}</p>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      ) : null}

      <section className="section" aria-labelledby="map-list-title">
        <h2 id="map-list-title" className="section__title">
          Lista de reportes
        </h2>
        {!signedIn ? (
          <StatePanel
            kind="empty"
            title="Inicia sesión para confirmar"
            description="Puedes explorar el mapa libremente. Para corroborar una alerta, entra en Perfil."
          />
        ) : null}
        <ReportList
          reports={reports}
          loading={loading}
          error={error}
          offline={offline}
          confirmedIds={confirmedIds}
          canConfirm={signedIn}
          confirmingId={confirmingId}
          onConfirm={handleConfirm}
        />
      </section>
    </div>
  )
}
