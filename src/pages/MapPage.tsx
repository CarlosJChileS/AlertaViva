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
import { ManabiAidIndex, ManabiAidLayer } from '@/components/reports/ManabiAidPoints'
import { ManabiCategoryLegend, ManabiNewsIndex, ManabiNewsLayer, newsCategoryLabels } from '@/components/reports/ManabiNewsLayer'
import { categoryLabel } from '@/components/ui/CategoryLabel'
import { reportStatusLabels } from '@/components/ui/ReportStatus'
import { FloodZonesLayer, type ZoneStatus } from '@/integrations/official/FloodZonesLayer'
import { floodZoneColors, floodZonesUrl } from '@/integrations/official/risk'
import { manabiNews, type ManabiNewsCategory } from '@/integrations/news/manabi'
import { manabiMonitoring } from '@/integrations/official/manabiMonitoring'

const zoneMessages: Record<ZoneStatus, string> = {
  zoom: 'Acerca el mapa para consultar un área de Ecuador.',
  loading: 'Consultando la capa oficial…',
  ready: 'Niveles de susceptibilidad según la capa oficial.',
  officialImage: 'Vista de susceptibilidad dibujada por la fuente oficial.',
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
  const [showZones, setShowZones] = useState(true)
  const [showManabi, setShowManabi] = useState(true)
  const [showAid, setShowAid] = useState(true)
  const [showMonitoring, setShowMonitoring] = useState(true)
  const [manabiFocusRequest, setManabiFocusRequest] = useState(0)
  const [manabiCategory, setManabiCategory] = useState<ManabiNewsCategory | ''>('')
  const [zoneStatus, setZoneStatus] = useState<ZoneStatus>('zoom')
  const requestSequence = useRef(0)
  const confirmationInFlight = useRef(false)
  const mapAnchor = useRef<HTMLDivElement>(null)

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
  const filteredNews = useMemo(() => manabiNews.filter((item) => !manabiCategory || item.category === manabiCategory), [manabiCategory])
  const mapItems = useMemo(() => [
    ...(showManabi ? filteredNews : []),
    ...(showMonitoring ? manabiMonitoring : []),
  ], [showManabi, filteredNews, showMonitoring])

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

      {offline && <p className="field__hint" role="status">Sin conexión. Las imágenes del mapa pueden estar incompletas.</p>}
      <ManabiCategoryLegend items={mapItems} />
      <div className="map-anchor" tabIndex={-1} ref={mapAnchor}>
        <ReportMap reports={filtered}>
          {showZones && <FloodZonesLayer onStatus={setZoneStatus} />}
          <ManabiNewsLayer items={mapItems} focusRequest={manabiFocusRequest} />
          {showAid && <ManabiAidLayer />}
        </ReportMap>
      </div>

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

      <fieldset className="map-layer-controls">
        <legend>Capas del mapa</legend>
        <label>
          <input type="checkbox" checked={showManabi} onChange={(event) => {
            setShowManabi(event.target.checked)
            setManabiFocusRequest(0)
          }} />
          Noticias de Manabí
        </label>
        <label>
          <input type="checkbox" checked={showAid} onChange={event => setShowAid(event.target.checked)} />
          Puntos de ayuda en Manabí
        </label>
        <label>
          <input type="checkbox" checked={showMonitoring} onChange={event => setShowMonitoring(event.target.checked)} />
          Crecidas, sectores en seguimiento y acceso a ayuda
        </label>
        <label>
          <input type="checkbox" checked={showZones} onChange={event => setShowZones(event.target.checked)} />
          Zonas susceptibles a inundaciones (capa oficial)
        </label>
        {showManabi && (
          <div className="map-news-actions">
            <label className="field">
              <span className="field__label">Filtrar noticias de Manabí</span>
              <select className="select" value={manabiCategory} onChange={(event) => setManabiCategory(event.target.value as ManabiNewsCategory | '')}>
                <option value="">Todos los incidentes de prensa</option>
                {Array.from(new Set(manabiNews.map(item => item.category))).map((value) => (
                  <option key={value} value={value}>{newsCategoryLabels[value]}</option>
                ))}
              </select>
            </label>
            <button type="button" className="button button--secondary" disabled={filteredNews.length === 0} onClick={() => {
              setManabiFocusRequest((request) => request + 1)
              mapAnchor.current?.focus({ preventScroll: true })
              mapAnchor.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
            }}>
              Centrar en Manabí
            </button>
          </div>
        )}
      </fieldset>
      {showZones && <p className="field__hint" role="status">
        {zoneMessages[zoneStatus]} Fuente: <a href={floodZonesUrl} target="_blank" rel="noreferrer">Gestión de Riesgos de Ecuador</a>.
      </p>}
      {showZones && (zoneStatus === 'ready' || zoneStatus === 'officialImage') && (
        <div className="map-legend" aria-label="Susceptibilidad oficial a inundaciones">
          {Object.entries(floodZoneColors).map(([level, color]) => (
            <span key={level}>
              <span aria-hidden="true" style={{ display: 'inline-block', background: color, width: '0.8rem', height: '0.8rem', border: '1px solid #713f12', marginInlineEnd: '0.25rem' }} />
              {level[0] + level.slice(1).toLowerCase()}
            </span>
          ))}
        </div>
      )}
      <div className="map-legend" aria-label="Gravedad de reportes">
        <span>Gravedad percibida</span>
        <span data-severity="low">Baja</span>
        <span data-severity="medium">Media</span>
        <span data-severity="high">Alta</span>
        <span data-severity="critical">Crítica</span>
      </div>
      {showManabi && (
        <div className="stack">
          <div className="map-legend" aria-label="Noticias de Manabí">
            <span>Prensa</span>
            <span>Punto aproximado</span>
            {filteredNews.some((item) => Boolean(item.geometry)) && <span data-news-symbol="route">Trazado de referencia</span>}
            <span data-news-symbol="archive">Archivo · más de 14 días</span>
          </div>
          <p className="field__hint">
            Consulta la fecha de cada reporte y el{' '}
            <a href="https://www.ecu911.gob.ec/consulta-de-vias/" target="_blank" rel="noreferrer">estado vial oficial de ECU 911</a>{' '}
            antes de viajar.
          </p>
          {filteredNews.length > 0 ? <ManabiNewsIndex items={filteredNews} /> : <p className="field__hint" role="status">No hay noticias cargadas para esta categoría.</p>}
        </div>
      )}

      {showMonitoring && (
        <div className="stack">
          <p className="field__hint">Consulta el corte de cada ficha. La cobertura de ayuda y el nivel actual de los ríos requieren confirmación.</p>
          <ManabiNewsIndex items={manabiMonitoring} heading="Consultar seguimiento y solicitudes de ayuda" />
          <Link to="/ayuda">Publicar una necesidad de ayuda</Link>
        </div>
      )}
      {showAid && <ManabiAidIndex />}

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
