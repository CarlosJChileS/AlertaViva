import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  confirmReport,
  getSession,
  listMyConfirmations,
  listReports,
  reportCategories,
  reportStatuses,
  subscribeReports,
  type Report,
  type ReportCategory,
  type ReportStatus,
} from '@/lib/alertaviva'
import { ReportList } from '@/components/reports/ReportList'
import { ReportMap } from '@/components/reports/ReportMap'
import { categoryLabel } from '@/components/ui/CategoryLabel'
import { reportStatusLabels } from '@/components/ui/ReportStatus'
import { FloodZonesLayer, type ZoneStatus } from '@/integrations/official/FloodZonesLayer'
import { floodZonesUrl } from '@/integrations/official/risk'

const zoneMessages: Record<ZoneStatus, string> = {
  zoom: 'Acerca el mapa para consultar un área de Ecuador.',
  loading: 'Consultando la capa oficial…',
  ready: 'El color violeta indica zonas de susceptibilidad según la capa oficial.',
  empty: 'La consulta de esta área no devolvió polígonos.',
  error: 'La capa oficial de susceptibilidad no está disponible.',
}

export function MapPage() {
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [offline, setOffline] = useState(!navigator.onLine)
  const [userId, setUserId] = useState<string | null>(null)
  const [confirmedIds, setConfirmedIds] = useState<Set<string>>(new Set())
  const [confirmingId, setConfirmingId] = useState<string | null>(null)
  const [category, setCategory] = useState<ReportCategory | ''>('')
  const [status, setStatus] = useState<ReportStatus | ''>('')
  const [showZones, setShowZones] = useState(false)
  const [zoneStatus, setZoneStatus] = useState<ZoneStatus>('zoom')
  const requestSequence = useRef(0)
  const confirmationInFlight = useRef(false)

  const load = useCallback(async () => {
    const sequence = ++requestSequence.current
    try {
      const session = await getSession()
      const [data, mine] = await Promise.all([
        listReports(),
        session ? listMyConfirmations() : Promise.resolve([]),
      ])
      if (requestSequence.current !== sequence) return
      setUserId(session?.user.id ?? null)
      setReports(data)
      setConfirmedIds(new Set(mine))
      setError(null)
    } catch (err) {
      if (requestSequence.current === sequence) {
        setError(err instanceof Error ? err.message : 'No se pudieron cargar los reportes.')
      }
    } finally {
      if (requestSequence.current === sequence) setLoading(false)
    }
  }, [])

  useEffect(() => {
    const syncOnline = () => setOffline(!navigator.onLine)
    window.addEventListener('online', syncOnline)
    window.addEventListener('offline', syncOnline)
    void load()
    const unsubscribe = subscribeReports(load)
    return () => {
      ++requestSequence.current
      unsubscribe()
      window.removeEventListener('online', syncOnline)
      window.removeEventListener('offline', syncOnline)
    }
  }, [load])

  const filtered = useMemo(() =>
    reports.filter((report) => report.status !== 'rejected' && (!category || report.category === category) && (!status || report.status === status)),
    [reports, category, status],
  )

  async function handleConfirm(reportId: string) {
    const report = reports.find((candidate) => candidate.id === reportId)
    if (!navigator.onLine || !userId || !report || report.user_id === userId || confirmedIds.has(reportId) || confirmationInFlight.current) return
    confirmationInFlight.current = true
    setConfirmingId(reportId)
    setActionError(null)
    try {
      await confirmReport(reportId)
      setConfirmedIds((previous) => new Set(previous).add(reportId))
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'No se pudo confirmar el reporte.')
    } finally {
      await load()
      confirmationInFlight.current = false
      setConfirmingId(null)
    }
  }

  return (
    <div className="page">
      <section className="section">
        <h1 className="section__title">Mapa de alertas</h1>
        <p className="section__subtitle">
          Explora los reportes ciudadanos y su estado de revisión. La ausencia de reportes no indica que una zona sea segura.
        </p>
      </section>

      <div className="map-filters" aria-label="Filtros del mapa">
        <label className="field">
          <span className="field__label">Filtrar por categoría</span>
          <select className="select" value={category} onChange={(event) => setCategory(event.target.value as ReportCategory | '')}>
            <option value="">Todas las categorías</option>
            {reportCategories.map((value) => <option key={value} value={value}>{categoryLabel(value)}</option>)}
          </select>
        </label>
        <label className="field">
          <span className="field__label">Filtrar por estado</span>
          <select className="select" value={status} onChange={(event) => setStatus(event.target.value as ReportStatus | '')}>
            <option value="">Todos los estados</option>
            {reportStatuses.filter(value => value !== 'rejected').map((value) => <option key={value} value={value}>{reportStatusLabels[value]}</option>)}
          </select>
        </label>
      </div>

      {offline && <p className="field__hint" role="status">Sin conexión. Las imágenes del mapa pueden estar incompletas.</p>}
      <label className="button-row">
        <input type="checkbox" checked={showZones} onChange={event => setShowZones(event.target.checked)} />
        Zonas susceptibles a inundaciones
      </label>
      {showZones && <p className="field__hint" role="status">
        {zoneMessages[zoneStatus]} Fuente: <a href={floodZonesUrl} target="_blank" rel="noreferrer">Gestión de Riesgos de Ecuador</a>.
      </p>}
      <ReportMap reports={filtered}>
        {showZones && <FloodZonesLayer onStatus={setZoneStatus} />}
      </ReportMap>
      <div className="map-legend" aria-label="Gravedad de reportes">
        <span>Gravedad percibida</span>
        <span data-severity="low">Baja</span>
        <span data-severity="medium">Media</span>
        <span data-severity="high">Alta</span>
        <span data-severity="critical">Crítica</span>
      </div>

      <section className="section" aria-labelledby="map-list-title">
        <h2 id="map-list-title" className="section__title">Lista de reportes</h2>
        <p className="section__subtitle">
          La corroboración comunitaria no representa una confirmación oficial.
          {!userId && <> <Link to="/perfil">Inicia sesión para confirmar.</Link></>}
        </p>
        {actionError && <p className="inline-error" role="alert">{actionError}</p>}
        <ReportList
          reports={filtered}
          loading={loading}
          error={error}
          offline={offline}
          emptyTitle={category || status ? 'Sin coincidencias' : 'Sin puntos en el mapa'}
          emptyDescription={category || status ? 'Cambia los filtros para ver otros reportes.' : 'Cuando existan reportes con ubicación, aparecerán aquí.'}
          confirmedIds={confirmedIds}
          canConfirm={(report) => Boolean(userId) && report.user_id !== userId && report.status !== 'resolved' && !offline}
          confirmingId={confirmingId}
          onConfirm={handleConfirm}
        />
      </section>
    </div>
  )
}
