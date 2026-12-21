import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useMapEvents, WMSTileLayer } from 'react-leaflet'
import { CloudRain, Crosshair, HandHeart, Layers3, MapPin, Search, TriangleAlert } from 'lucide-react'
import {
  confirmReport,
  getSession,
  isAidPoint,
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
import { isAidTopic, MapTopicFilters, matchesMapTopic, type MapTopic } from '@/components/reports/MapTopicFilters'
import { MapBoundsFocus, ProvinceMapFocus, ReportMap } from '@/components/reports/ReportMap'
import { DeviceLocationMarker } from '@/components/reports/DeviceLocationMarker'
import { MapIncidentFocus } from '@/components/reports/MapIncidentFocus'
import { RoadReferenceLayer } from '@/components/reports/RoadReferenceLayer'
import { OfficialOperationsLinks, useOfficialOperations } from '@/components/reports/OfficialOperationsLinks'
import { getProvinceBounds, ProvinceImpactLayer, ProvinceImpactSummary, ProvinceOutline } from '@/components/reports/ProvinceImpactLayer'
import { manabiCantonArea, ManabiCantonsLayer } from '@/components/reports/ManabiCantonsLayer'
import { CantonSelector, cantonNoticeCounts, ManabiCantonPanel } from '@/components/reports/ManabiCantonPanel'
import { AidConnectionsLayer } from '@/components/reports/AidConnectionsLayer'
import { AidSituation } from '@/components/reports/AidSituation'
import { IncidentHeatLayer, IncidentHeatLegend } from '@/components/reports/IncidentHeatLayer'
import { usePendingAid } from '@/components/reports/usePendingAid'
import { FocusedAidIndex, ManabiAidIndex, ManabiAidLayer } from '@/components/reports/ManabiAidPoints'
import { ManabiCategoryLegend, ManabiNewsIndex, ManabiNewsLayer, newsCategoryLabels } from '@/components/reports/ManabiNewsLayer'
import { categoryLabel } from '@/components/ui/CategoryLabel'
import { reportStatusLabels } from '@/components/ui/ReportStatus'
import { AuthorityBulletinLayer, AuthorityBulletinList, useAuthorityBulletins } from '@/integrations/official/AuthorityBulletins'
import { OfficialAlerts, OfficialAlertAreas, useOfficialAlerts } from '@/integrations/official/OfficialAlerts'
import { FloodZonesLayer, type ZoneStatus } from '@/integrations/official/FloodZonesLayer'
import { floodZonesUrl } from '@/integrations/official/risk'
import { RainfallLayer, RainfallSummary, useRegionalRainfall } from '@/integrations/official/RainfallStatus'
import type { ManabiNewsCategory } from '@/integrations/news/manabi'
import { manabiContext, manabiPress } from '@/integrations/manabiCatalog'
import { useAyudaManta } from '@/integrations/official/useAyudaManta'
import { formatSourceTime } from '@/integrations/usePublicSnapshot'
import { mantaSectorAid } from '@/integrations/official/mantaSectorAid'
import { usePublishedNews } from '@/integrations/news/usePublishedNews'
import { aidSupplyLabels, findAidConnections } from '@/integrations/official/aidConnections'
import { provinces, searchText, type Province } from '@/integrations/ecuador'
import { censusBoundariesWms, formatPopulation } from '@/integrations/official/population'
import { fallbackProvinceImpacts } from '@/integrations/official/provinceImpacts'
import { findManabiCanton, matchesManabiCanton, type ManabiCantonName } from '@/integrations/official/manabiCantons'
import { useDeviceLocation } from '@/integrations/useDeviceLocation'
import { distanceFrom, distanceLabel, rankByDistance } from '@/integrations/aidDistance'
import '@/styles/map-panel.css'

const zoneMessages: Record<ZoneStatus, string> = {
  overview: 'Vista general de Ecuador continental.',
  loading: 'Consultando el detalle de la capa oficial.',
  ready: 'Detalle de la capa oficial disponible.',
  backup: 'El servidor de detalle no respondió. Se muestra la vista general guardada.',
}

const nearbyRadius = 15
function MapZoomObserver({ onZoom }: { onZoom: (zoom: number) => void }) {
  const map = useMapEvents({ zoomend: () => onZoom(map.getZoom()) })
  useEffect(() => { onZoom(map.getZoom()) }, [map, onZoom])
  return null
}

export function MapPage() {
  const published = usePublishedNews()
  const mantaUpdates = useAyudaManta()
  const communityContext = useMemo(() => [...manabiContext, ...mantaUpdates.items], [mantaUpdates.items])
  const officialAlerts = useOfficialAlerts()
  const authorityFeed = useAuthorityBulletins()
  const [showAuthorityMarkers, setShowAuthorityMarkers] = useState(true)
  const [showAlertAreas, setShowAlertAreas] = useState(false)
  const { position, locating, locationError, locate, removeLocation } = useDeviceLocation()
  const [params, setParams] = useSearchParams()
  const roadsOnly = params.get('capa') === 'vias'
  const mantaSectorsOnly = params.get('capa') === 'sectores-manta'
  const specialView = roadsOnly || mantaSectorsOnly
  const sectorStatus = params.get('estado')
  const regionFilter = params.get('provincia') ?? ''
  const [mapZoom, setMapZoom] = useState(6)
  const [showCensus, setShowCensus] = useState(false)
  const [showImpactColors, setShowImpactColors] = useState(false)
  const impactSnapshot = useOfficialOperations().snapshot?.data.shelters?.impacts ?? fallbackProvinceImpacts
  const nationalOverview = !specialView && (regionFilter === 'ecuador' || regionFilter === 'continental') &&
    !params.has('incidente') && !params.has('ayuda') && !params.has('red') && mapZoom <= 8
  const province = provinces.find(({ name }) => name === regionFilter)
  const canton = !specialView && province?.name === 'Manabí' ? findManabiCanton(params.get('canton')) : undefined
  const requestedArea = regionFilter === 'ecuador' || regionFilter === 'continental' ? regionFilter : province
  const provinceFocus = mantaSectorsOnly || params.has('incidente') || params.has('ayuda') || params.has('red') ? undefined : requestedArea
  const nearPosition = !specialView && params.get('vista') === 'cerca' ? position : null
  const overviewTitle = !specialView && !params.has('incidente') && !params.has('ayuda') && !params.has('red')
    ? nearPosition ? 'A 15 km de tu ubicación' : province?.name : undefined
  const [overviewTopic, setOverviewTopic] = useState<MapTopic>('all')
  const activeTopic = specialView ? 'all' : overviewTopic
  const isNearby = (item: { latitude: number; longitude: number }) =>
    !nearPosition || (distanceFrom(nearPosition, item) ?? Infinity) <= nearbyRadius
  const [mapSearch, setMapSearch] = useState('')
  const terms = searchText(mapSearch).split(/\s+/).filter(Boolean)
  const matchesProvince = (value?: string | null) => !province || searchText(value ?? '') === searchText(province.name)
  const matchesSearch = (value: string) => terms.every(term => searchText(value).includes(term))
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
  const [showRainfall, setShowRainfall] = useState(true)
  const rainfall = useRegionalRainfall()
  const [showHeat, setShowHeat] = useState(false)
  const [showManabi, setShowManabi] = useState(true)
  const [showAid, setShowAid] = useState(true)
  const [showMonitoring, setShowMonitoring] = useState(true)
  const [showRequests, setShowRequests] = useState(true)
  const { items: pendingAid, unavailable: aidUnavailable } = usePendingAid()
  const [provinceFocusRequest, setProvinceFocusRequest] = useState(0)
  const [manabiCategory, setManabiCategory] = useState<ManabiNewsCategory | ''>('')
  const [zoneStatus, setZoneStatus] = useState<ZoneStatus>('overview')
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

  const scopedReports = reports.filter(report =>
    report.status !== 'rejected' && (!category || report.category === category) && (!status || report.status === status) &&
    (!canton || matchesManabiCanton(canton, report.city ?? '', report.region ?? '')) &&
    isNearby(report) && matchesProvince(report.region) && matchesSearch([report.city, report.region, report.description, categoryLabel(report.category)].join(' ')),
  )
  const news = useMemo(() => [...manabiPress, ...published], [published])
  const cantonArea = canton ? manabiCantonArea(canton) : undefined
  const cantonItems = useMemo(() => [...news, ...communityContext, ...pendingAid], [news, communityContext, pendingAid])
  const cantonCounts = useMemo(() => cantonNoticeCounts(cantonItems), [cantonItems])
  const filteredNews = news.filter(item => !manabiCategory || item.category === manabiCategory)
  const sectorItems = [...mantaSectorAid, ...mantaUpdates.items].filter(item =>
    (sectorStatus === 'falta' ? Boolean(item.needs?.length) : sectorStatus === 'llego' ? Boolean(item.aidReceived?.length) : true) &&
    matchesSearch(`${item.title} ${item.canton} ${item.needs?.join(' ')}`))
  const scopedItems = mantaSectorsOnly ? sectorItems : [
    ...(roadsOnly ? news : showManabi ? filteredNews : []),
    ...(showMonitoring ? communityContext : []),
    ...(showRequests ? pendingAid : []),
  ].filter(item => (!roadsOnly || item.category === 'road' || item.category === 'bridge') &&
    (item.id === params.get('incidente') ||
      ((!canton || matchesManabiCanton(canton, item.canton, item.province ?? 'Manabí')) &&
        isNearby(item) && matchesProvince(item.province ?? 'Manabí') && matchesSearch(`${item.canton} ${item.title} ${item.summary}`))))
  const matchesTopic = (item: Parameters<typeof matchesMapTopic>[1]) => matchesMapTopic(activeTopic, item)
  const mapItems = scopedItems.filter(matchesTopic)
  const filtered = scopedReports.filter(matchesTopic)
  const needsToConnect = mapItems.filter(item => item.requestedSupplies?.length || item.needs?.length || item.aidReceived?.length)
  const selectedNeed = params.get('red')
  const focusedNeed = needsToConnect.find(item => item.id === selectedNeed)
    ?? mapItems.find(item => item.origin === 'request' && item.id === selectedNeed)
  const connections = useMemo(() => focusedNeed ? findAidConnections(focusedNeed) : [], [focusedNeed])
  const rankedConnections = rankByDistance(connections, position, connection => connection.point)
  const view = showHeat ? undefined
    : showManabi && showMonitoring && showZones && showRainfall && showAid && showRequests ? 'all'
    : showManabi && showMonitoring && !showZones && !showRainfall && !showAid && !showRequests ? 'incidents'
    : !showManabi && !showMonitoring && !showZones && !showRainfall && showAid && showRequests ? 'aid'
    : !showManabi && !showMonitoring && showZones && showRainfall && !showAid && !showRequests ? 'rain'
    : undefined
  const mapReports = mantaSectorsOnly ? [] : filtered.filter(report => roadsOnly ? report.category === 'blocked_road' : isAidPoint(report.category)
    ? showAid && report.status === 'verified'
    : view !== 'aid' && view !== 'rain')
  const overviewSort = nearPosition ? rankByDistance(mapItems, nearPosition, item => item).map(({ entry }) => entry)
    : [...mapItems].sort((left, right) => Date.parse(right.publishedAt) - Date.parse(left.publishedAt))
  const aidVisible = showAid && (activeTopic === 'all' || (isAidTopic(activeTopic) && activeTopic !== 'needs'))
  const aidKind = activeTopic === 'shelter' || activeTopic === 'donation' ? activeTopic : undefined
  const roadReferencesVisible = !mantaSectorsOnly && (roadsOnly ||
    (!canton && showManabi && (!manabiCategory || manabiCategory === 'road' || manabiCategory === 'bridge') &&
      (activeTopic === 'all' || activeTopic === 'roads')))

  function chooseView(next: 'all' | 'incidents' | 'aid' | 'rain') {
    setOverviewTopic('all')
    if (specialView) {
      const nextParams = new URLSearchParams(params)
      nextParams.delete('capa')
      nextParams.delete('estado')
      setParams(nextParams)
    }
    setShowManabi(next === 'all' || next === 'incidents')
    setShowMonitoring(next === 'all' || next === 'incidents')
    setShowAid(next === 'all' || next === 'aid')
    setShowRequests(next === 'all' || next === 'aid')
    setShowZones(next === 'all' || next === 'rain')
    setShowRainfall(next === 'all' || next === 'rain')
    setShowHeat(false)
    if (next === 'all') setShowAuthorityMarkers(true)
  }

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

  function centerOnManabi() {
    setParams({ provincia: 'Manabí' })
    setProvinceFocusRequest(request => request + 1)
    simplifyFocusedView()
    scrollToMap()
  }

  function openProvince(name: Province['name']) {
    setParams({ provincia: name })
    simplifyFocusedView()
    scrollToMap()
  }

  function selectManabiCanton(name?: ManabiCantonName) {
    setOverviewTopic('all')
    setParams({ provincia: 'Manabí', ...(name ? { canton: name } : {}) })
  }

  function simplifyFocusedView() {
    setMapSearch('')
    setOverviewTopic('all')
    setCategory('')
    setStatus('')
    setManabiCategory('')
    setShowManabi(true)
    setShowMonitoring(true)
    setShowRequests(true)
    setShowAid(true)
    setShowRainfall(false)
    setShowZones(false)
    setShowHeat(false)
  }

  function scrollToMap() {
    mapAnchor.current?.focus({ preventScroll: true })
    mapAnchor.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
  }

  return (
    <div className="page map-panel">
      <header className="map-panel__header page-intro">
        <div>
          <h1 className="section__title">Mapa de alertas</h1>
          <p className="section__subtitle">Explora las 24 provincias. Usa las capas para consultar afectaciones y ayuda documentada.</p>
        </div>
        <div className="button-row map-panel__actions">
          <Link className="button button--secondary" to="/vias">Estado de las vías</Link>
          <Link className="button button--secondary" to="/fuentes-oficiales">Geovisores oficiales</Link>
          <button type="button" className="button button--primary" disabled={locating} onClick={() => locate(() => {
            setParams({ vista: 'cerca' })
            simplifyFocusedView()
            scrollToMap()
          })}>
            <Crosshair size={17} aria-hidden="true" /> {locating ? 'Buscando ubicación…' : position ? 'Centrar en mi ubicación' : 'Usar mi ubicación'}
          </button>
          <button type="button" className="button button--secondary" onClick={centerOnManabi}>
            <Crosshair size={17} aria-hidden="true" /> Centrar en Manabí
          </button>
          {!specialView && <button type="button" className="button button--secondary" onClick={() => {
            setParams({ provincia: 'ecuador' })
            setProvinceFocusRequest(request => request + 1)
            simplifyFocusedView()
            scrollToMap()
          }}>Ver todo Ecuador</button>}
          {!specialView && !nationalOverview && <a className="button button--secondary map-panel__filters-link" href="#mapa-controles"><Layers3 size={17} aria-hidden="true" /> Capas y filtros</a>}
        </div>
      </header>

      {locationError && <p className="field__hint" role="status">{locationError}</p>}
      {position && <div className="button-row map-panel__location-status">
        <p className="field__hint" role="status">El punto azul muestra tu ubicación en esta vista.</p>
        <button type="button" className="button button--secondary" disabled={locating} onClick={() => {
          removeLocation()
          if (nearPosition) { setOverviewTopic('all'); setParams({}) }
        }}>Quitar mi ubicación</button>
      </div>}
      {offline && <p className="field__hint" role="status">Sin conexión. Las imágenes del mapa pueden estar incompletas.</p>}
      <div className="map-toolbar" role="search" aria-label="Buscar en el mapa">
        {!mantaSectorsOnly && <label className="field">
          <span className="field__label"><MapPin size={17} aria-hidden="true" /> Provincia</span>
          <select className="select" value={regionFilter} onChange={event => {
            const name = event.target.value
            if (roadsOnly) {
              setParams({ capa: 'vias', ...(name ? { provincia: name } : {}) })
              return
            }
            setParams(name ? { provincia: name } : {})
            setProvinceFocusRequest(request => request + 1)
            simplifyFocusedView()
          }}>
            <option value="">Todos los datos · vista inicial de Manabí</option>
            <option value="continental">Ecuador continental</option>
            <option value="ecuador">Todo Ecuador</option>
            {provinces.map(({ name }) => <option key={name}>{name}</option>)}
          </select>
        </label>}
        <label className="field">
          <span className="field__label"><Search size={17} aria-hidden="true" /> Buscar en el mapa</span>
          <input className="input" type="search" value={mapSearch} onChange={event => setMapSearch(event.target.value)} placeholder="Cantón, río, vía o afectación" />
        </label>
        {mantaSectorsOnly ? <p className="field__hint" role="status">{sectorItems.length} sectores en esta vista.</p>
          : (province || mapSearch) && <p className="field__hint" role="status">{mapItems.length + filtered.length} resultados de incidentes y solicitudes. Los refugios y acopios tienen su propia capa.</p>}
        {mapSearch && mapItems.length > 0 && <ul className="map-toolbar__results" aria-label="Resultados en el mapa">
          {mapItems.slice(0, 6).map(item => <li key={item.id}>
            <Link to={`/mapa?${new URLSearchParams({ ...(province ? { provincia: province.name } : {}), ...(specialView ? { capa: roadsOnly ? 'vias' : 'sectores-manta' } : {}), ...(mantaSectorsOnly && sectorStatus ? { estado: sectorStatus } : {}), incidente: item.id })}`}
              onClick={scrollToMap}><MapPin size={15} aria-hidden="true" /> {item.title}</Link>
          </li>)}
        </ul>}
      </div>
      <details className="map-layer-options" open={specialView || undefined}>
        <summary>Más capas y vistas</summary>
      <div className="map-panel__quick" role="group" aria-label="Vistas rápidas del mapa">
        <button type="button" className="button button--secondary" aria-pressed={!specialView && view === 'all'} onClick={() => chooseView('all')}><Layers3 size={17} aria-hidden="true" /> Todo</button>
        <button type="button" className="button button--secondary" aria-pressed={!specialView && view === 'incidents'} onClick={() => chooseView('incidents')}><TriangleAlert size={17} aria-hidden="true" /> Incidentes</button>
        <button type="button" className="button button--secondary" aria-pressed={!specialView && view === 'aid'} onClick={() => chooseView('aid')}><HandHeart size={17} aria-hidden="true" /> Buscar ayuda</button>
        <button type="button" className="button button--secondary" aria-pressed={!specialView && view === 'rain'} onClick={() => chooseView('rain')}><CloudRain size={17} aria-hidden="true" /> Lluvias</button>
        <button type="button" className="button button--secondary" aria-pressed={roadsOnly} onClick={() => {
          setParams({ capa: 'vias', provincia: province?.name ?? 'ecuador' })
          scrollToMap()
        }}>Vías y puentes</button>
        <button type="button" className="button button--secondary" aria-pressed={mantaSectorsOnly} onClick={() => {
          setMapSearch('')
          setParams({ capa: 'sectores-manta' })
        }}>Ayuda por sector en Manta</button>
      </div>
      </details>
      {mantaSectorsOnly && <div className="button-row" role="group" aria-label="Estado de ayuda por sector">
        {[['', 'Todos los sectores'], ['falta', 'Dónde falta ayuda'], ['llego', 'Dónde llegó ayuda']].map(([value, label]) =>
          <button key={label} type="button" className="button button--secondary" aria-pressed={(sectorStatus ?? '') === value} onClick={() =>
            setParams({ capa: 'sectores-manta', ...(value ? { estado: value } : {}) })
          }>{label}</button>)}
      </div>}
      <p className="field__hint">{roadsOnly
        ? 'Los recuadros con ↔ agrupan avisos por provincia. Abre cada aviso para consultar el tramo y su fuente.'
        : 'Los círculos con número agrupan avisos cercanos. Toca uno para abrir las fichas de ese grupo. Los iconos individuales abren su ficha.'}</p>
      {!specialView && <Link to="/#home-map">Ver puntos por ciudad o cantón</Link>}
      {!specialView && <div className="map-panel__aid-select">
        <label className="field">
          <span className="field__label"><HandHeart size={17} aria-hidden="true" /> Conectar comunidad con centros de acopio</span>
          <select className="select" value={focusedNeed?.id ?? ''} onChange={event => {
            const id = event.target.value
            setParams(id ? { red: id } : {})
            if (id) setShowAid(true)
          }}>
            <option value="">Selecciona una necesidad</option>
            <optgroup label="Aislamiento o acceso difícil reportado">
              {needsToConnect.filter(need => need.accessLimited).map(need => <option key={need.id} value={need.id}>{need.title}</option>)}
            </optgroup>
            <optgroup label="Otras comunidades y solicitudes">
              {needsToConnect.filter(need => !need.accessLimited).map(need => <option key={need.id} value={need.id}>{need.title}</option>)}
            </optgroup>
          </select>
        </label>
        {focusedNeed && showAid ? <a href="#aid-community-title">Ver necesidades, entregas y centros</a>
          : <p className="field__hint">Consulta necesidades, entregas documentadas y opciones para donar.</p>}
      </div>}
      <div className="map-panel__workspace">
        <div className="map-panel__view">
          <div className="map-anchor" tabIndex={-1} ref={mapAnchor}>
            {nationalOverview && <ProvinceImpactSummary snapshot={impactSnapshot} onSelect={openProvince} showImpact={showImpactColors} />}
            {!specialView && province?.name === 'Manabí' && <div className="map-focus">
              <CantonSelector selected={canton} onSelect={selectManabiCanton} />
              <p className="field__hint">Toca un cantón o elígelo en la lista para acercarte. Toca un icono para ver su ficha.</p>
              {canton && <a href="#canton-brief">Ver fichas de {canton}</a>}
            </div>}
            {overviewTitle && <section className="map-focus" aria-labelledby="map-focus-title">
              <div className="map-focus__title">
                <h2 id="map-focus-title">{overviewTitle}</h2>
                <a href="#map-focus-list">Ver fichas sin acercar</a>
              </div>
              {province && <>
                {impactSnapshot.rows[province.name] && <p className="field__hint">
                  {formatPopulation(impactSnapshot.rows[province.name].people)} personas impactadas por lluvias · <a href={impactSnapshot.source} target="_blank" rel="noreferrer">{impactSnapshot.cut}</a>
                </p>}
              </>}
              {aidVisible && <FocusedAidIndex city={cantonArea} kind={aidKind} province={province?.name} near={nearPosition} radiusKm={nearbyRadius} summaryOnly />}
              {province && !mapItems.length && !mapReports.length && <p className="field__hint">
                Sin avisos con ubicación en este filtro. Las vías y los refugios con ubicación pendiente aparecen con un icono de referencia provincial cuando hay registros.
              </p>}
            </section>}
            {!specialView && <MapTopicFilters label="Filtrar avisos de esta zona" value={activeTopic} onChange={topic => {
              if (topic === 'all') {
                chooseView('all')
                setMapSearch('')
                setCategory('')
                setStatus('')
                setManabiCategory('')
                return
              }
              if (isAidTopic(topic)) {
                setShowAid(true)
                setShowRequests(true)
                if (topic === 'help' || topic === 'needs') {
                  setShowManabi(true)
                  setShowMonitoring(true)
                  setManabiCategory('')
                }
              }
              if (topic === 'roads' || topic === 'affects') {
                setShowManabi(true)
                setShowMonitoring(true)
                setManabiCategory('')
              }
              setOverviewTopic(topic)
            }} />}
            {!specialView && <div className="map-alert-options">
              {officialAlerts.alerts.some(alert => alert.polygons?.length) && <label>
                <input type="checkbox" checked={showAlertAreas} onChange={event => setShowAlertAreas(event.target.checked)} /> Zonas de advertencia del INAMHI
              </label>}
              <details className="map-layer-options">
                <summary>Advertencias del INAMHI{officialAlerts.alerts.length ? ` (${officialAlerts.alerts.length})` : ''}</summary>
                <OfficialAlerts data={officialAlerts} />
              </details>
              <details className="map-layer-options">
                <summary>Comunicados del MSP y otras autoridades</summary>
                <label className="field__hint">
                  <input type="checkbox" checked={showAuthorityMarkers} onChange={event => setShowAuthorityMarkers(event.target.checked)} /> Mostrar boletines en el mapa
                </label>
                <AuthorityBulletinList feed={authorityFeed} province={province?.name} />
              </details>
            </div>}
            {specialView && <button type="button" className="button button--secondary" onClick={() => chooseView('all')}>Ver todo</button>}
            <ReportMap reports={mapReports}>
              <MapZoomObserver onZoom={setMapZoom} />
              {!specialView && !canton && !nearPosition && showAuthorityMarkers &&
                (activeTopic === 'all' || activeTopic === 'affects') && <AuthorityBulletinLayer
                  items={authorityFeed.snapshot?.data.items ?? []} province={province?.name} />}
              {!specialView && showAlertAreas && <OfficialAlertAreas alerts={officialAlerts.alerts} now={officialAlerts.now} />}
              {cantonArea ? <MapBoundsFocus bounds={cantonArea.bounds} /> : <ProvinceMapFocus key={provinceFocusRequest} province={provinceFocus} bounds={provinceFocus && typeof provinceFocus !== 'string' ? getProvinceBounds(provinceFocus.name) : undefined} />}
              {nationalOverview && <ProvinceImpactLayer snapshot={impactSnapshot} onSelect={openProvince} showImpact={showImpactColors} />}
              {!specialView && province && !canton && <ProvinceOutline name={province.name} />}
              {!specialView && province?.name === 'Manabí' && <ManabiCantonsLayer
                selected={canton} counts={cantonCounts} showLabels={!canton && mapZoom <= 9} onSelect={selectManabiCanton} />}
              {position && <DeviceLocationMarker position={position} focusZoom={nearPosition ? 13 : undefined} center={Boolean(nearPosition)} />}
              {!nationalOverview && showCensus && <WMSTileLayer url={censusBoundariesWms} layers="0,1,2" format="image/png" transparent attribution="INEC · Cartografía censal 2022" />}
              {!specialView && !nationalOverview && showZones && <FloodZonesLayer onStatus={setZoneStatus} />}
              {!specialView && !nationalOverview && showRainfall && rainfall.snapshot && <RainfallLayer data={rainfall.snapshot.data} province={province?.name} />}
              {!specialView && !nationalOverview && showHeat && <IncidentHeatLayer items={mapItems} reports={filtered} />}
              <ManabiNewsLayer items={mapItems} focusRequest={mantaSectorsOnly ? (params.has('incidente') ? 0 : 1) : 0}
                selectedId={params.get('incidente')} sectorAid={mantaSectorsOnly} showRoutes={!nationalOverview} />
              <MapIncidentFocus items={mapItems} />
              {roadReferencesVisible && <RoadReferenceLayer province={province?.name} matches={matchesSearch} />}
              {!specialView && aidVisible && <ManabiAidLayer kind={aidKind} followLink={!canton} city={cantonArea}
                province={province?.name} near={nearPosition} radiusKm={nearbyRadius} />}
              {showAid && focusedNeed && <AidConnectionsLayer need={focusedNeed} connections={connections} focus={!params.has('ayuda')} />}
            </ReportMap>
          </div>
          {canton && <ManabiCantonPanel canton={canton} items={cantonItems} />}
          {overviewTitle && <section className="map-focus__list" id="map-focus-list" aria-labelledby="map-focus-list-title">
            <h2 className="panel__title" id="map-focus-list-title">Avisos de esta zona</h2>
            {overviewSort.length > 0 ? <ManabiNewsIndex items={overviewSort} individual />
              : <p className="field__hint">No hay noticias o avisos documentados para este filtro.</p>}
            {mapReports.length > 0 && <a href="#map-list-title">Ver reportes ciudadanos de esta zona</a>}
            {aidVisible && <FocusedAidIndex city={cantonArea} kind={aidKind} province={province?.name} near={nearPosition} radiusKm={nearbyRadius} />}
          </section>}
          {!roadsOnly && focusedNeed && showAid && (
            <section className="map-panel__aid-results" aria-labelledby="aid-community-title">
              <header>
                <p className="field__hint">{focusedNeed.canton}</p>
                <h2 className="panel__title" id="aid-community-title" tabIndex={-1}>{focusedNeed.title}</h2>
              </header>
              <p>{focusedNeed.summary}</p>
              {focusedNeed.accessLimited && focusedNeed.sources[0] && (
                <p><a href={focusedNeed.sources[0].url} target="_blank" rel="noreferrer">{focusedNeed.sources[0].label}</a></p>
              )}
              <AidSituation item={focusedNeed} />
              <section className="map-panel__aid-centers" aria-labelledby="aid-matches-title">
                <h3 className="panel__title" id="aid-matches-title">Centros con insumos coincidentes</h3>
                {connections.length ? <>
                  <p className="field__hint">Las líneas punteadas muestran coincidencias de insumos. Confirma la recepción con el centro antes de coordinar una entrega.</p>
                  {params.has('ayuda') && <Link onClick={scrollToMap} to={`/mapa?red=${encodeURIComponent(focusedNeed.id)}`}>Ver todas las coincidencias en el mapa</Link>}
                  <ul>
                    {rankedConnections.map(({ entry: { point, supplies }, distance }) => (
                      <li key={point.id}>
                        <Link onClick={scrollToMap} to={`/mapa?red=${encodeURIComponent(focusedNeed.id)}&ayuda=${encodeURIComponent(point.id)}`}>{point.name}</Link>
                        <p>{supplies.map(supply => aidSupplyLabels[supply]).join(', ')}</p>
                        {distance !== undefined && <p className="field__hint">{distanceLabel(distance)}</p>}
                      </li>
                    ))}
                  </ul>
                </> : <p>No hay una convocatoria compatible documentada para esta comunidad.</p>}
              </section>
            </section>
          )}
          {nationalOverview ? <section className="map-panel__legend" aria-label="Iconos del mapa nacional">
            <ManabiCategoryLegend items={mapItems} showAid={showAid} />
          </section> : mantaSectorsOnly ? <section className="map-panel__legend" aria-label="Íconos de ayuda en Manta">
            <p><strong>Morado</strong> · Faltantes reportados</p>
            <p><strong>Verde</strong> · Entrega reportada sin faltantes anotados</p>
          </section> : <section className="map-panel__legend" aria-labelledby="map-key-title">
            <h2 id="map-key-title" className="panel__title">Leyenda del mapa</h2>
            <ManabiCategoryLegend items={mapItems} showAid={showAid} />
            {showRainfall && <p className="field__hint">Los círculos azules indican estaciones del INAMHI y los morados agrupan reportes de lluvia de CZ4.</p>}
            <dl className="map-panel__signals">
              <div><dt>Desbordes reportados</dt><dd>Hechos localizados con fecha y fuente.</dd></div>
              <div><dt>Ríos en seguimiento</dt><dd>Observaciones del último corte consultado.</dd></div>
              <div><dt>Susceptibilidad a inundaciones</dt><dd>Clasificación del terreno de la capa oficial.</dd></div>
            </dl>
            {!roadsOnly && showZones && (
              <div className="map-legend" aria-label="Susceptibilidad oficial a inundaciones">
                <span>Susceptibilidad oficial</span>
                <img src="/maps/mag-susceptibilidad-leyenda.png" alt="Escala de susceptibilidad del MAG: alta, media, baja y sin susceptibilidad" style={{ maxWidth: '100%', height: 'auto' }} />
              </div>
            )}
            <div className="map-legend" aria-label="Gravedad de reportes">
              <span>Gravedad percibida</span>
              <span data-severity="low">Baja</span>
              <span data-severity="medium">Media</span>
              <span data-severity="high">Alta</span>
              <span data-severity="critical">Crítica</span>
            </div>
            {showManabi && <div className="map-legend" aria-label="Noticias de Manabí">
              <span>Prensa</span>
              <span>Punto aproximado</span>
              {filteredNews.some((item) => Boolean(item.geometry)) && <span data-news-symbol="route">Trazado de referencia</span>}
              <span data-news-symbol="archive">Archivo · más de 14 días</span>
            </div>}
          </section>}
        </div>
        {nationalOverview ? <aside className="map-panel__tools" aria-label="Fuentes del mapa provincial">
          <h2 className="panel__title">Consultar el detalle</h2>
          <p>Toca un icono para consultar su ficha o una provincia para acercarte.</p>
          <label>
            <input type="checkbox" checked={showImpactColors} onChange={event => setShowImpactColors(event.target.checked)} /> Colorear provincias por impacto de lluvias
          </label>
          <Link to="/fuentes-oficiales">Cartografía y geovisores oficiales</Link>
        </aside> : mantaSectorsOnly ? <aside className="map-panel__tools" aria-label="Sectores de Manta">
          <p>Ubicaciones aproximadas de avisos comunitarios del 20 de diciembre. Confirma qué sigue haciendo falta antes de entregar.</p>
          <a href="https://ayuda-manta.vercel.app/" target="_blank" rel="noreferrer">Ver publicaciones nuevas en Ayuda Manta</a>
          {mantaUpdates.snapshot ? <p className="field__hint">
            {mantaUpdates.status === 'error' || mantaUpdates.status === 'offline' ? 'Última copia guardada' : 'Última consulta a Ayuda Manta'} · {formatSourceTime(mantaUpdates.snapshot.data.checkedAt)}. Incluye avisos de las 48 horas anteriores a esa consulta y el corte revisado.
            {mantaUpdates.snapshot.data.limited && ' La cantidad de avisos supera el límite de esta consulta.'}
          </p> : <p className="field__hint">{mantaUpdates.status === 'loading'
            ? 'Consultando Ayuda Manta…' : 'Ayuda Manta no está disponible en este momento. Se muestra el corte revisado.'}</p>}
          <ManabiNewsIndex items={sectorItems} heading="Ver avisos por sector" />
        </aside> : roadsOnly ? <aside className="map-panel__tools" aria-label="Fuentes viales">
          <p className="field__hint">Consulta la fecha del aviso y confirma el paso vigente antes de viajar.</p>
          <p className="field__hint">El icono verde indica circulación restablecida al corte que figura en la ficha.</p>
          <OfficialOperationsLinks kind="roads" />
          <Link to="/vias">Buscar todos los avisos viales</Link>
          <p><a href="https://www.ecu911.gob.ec/consulta-de-vias/" target="_blank" rel="noreferrer">Consultar vías en ECU 911</a></p>
        </aside> : <aside className="map-panel__tools" id="mapa-controles" tabIndex={-1} aria-label="Capas y filtros">
          <fieldset className="map-panel__layers">
            <legend>Capas del mapa</legend>
            <label><input type="checkbox" checked={showCensus} onChange={event => setShowCensus(event.target.checked)} /> Límites censales del INEC</label>
            <label>
              <input type="checkbox" checked={showManabi} onChange={(event) => {
                setShowManabi(event.target.checked)
              }} />
              Noticias verificadas
            </label>
            <label>
              <input type="checkbox" checked={showMonitoring} onChange={event => setShowMonitoring(event.target.checked)} />
              Crecidas, sectores en seguimiento y acceso a ayuda
            </label>
            <label>
              <input type="checkbox" checked={showZones} onChange={event => setShowZones(event.target.checked)} />
              Zonas susceptibles a inundaciones (capa oficial)
            </label>
            <label>
              <input type="checkbox" checked={showRainfall} onChange={event => setShowRainfall(event.target.checked)} />
              Monitoreo de lluvias CZ4 e INAMHI
            </label>
            <label>
              <input type="checkbox" checked={showHeat} onChange={event => setShowHeat(event.target.checked)}
                aria-describedby={showHeat ? 'map-heat-description' : undefined} />
              Mapa de calor de reportes
            </label>
            <label>
              <input type="checkbox" checked={showAid} onChange={event => setShowAid(event.target.checked)} />
              Refugios y centros de acopio
            </label>
            <label>
              <input type="checkbox" checked={showRequests} onChange={event => setShowRequests(event.target.checked)} />
              Solicitudes comunitarias abiertas
            </label>
          </fieldset>
          {showHeat && <div>
            <IncidentHeatLegend />
            <p className="map-panel__source field__hint" id="map-heat-description">Los colores muestran dónde se concentran los reportes publicados.</p>
          </div>}
          {showZones && <p className="map-panel__source field__hint" role="status">
            {zoneMessages[zoneStatus]} Susceptibilidad del terreno, con cartografía de 2024. <a href={floodZonesUrl} target="_blank" rel="noreferrer">Fuente MAG</a>.
          </p>}
          {showRainfall && <RainfallSummary state={rainfall} province={province?.name} />}
          {showManabi && (
            <label className="field">
              <span className="field__label">Filtrar noticias por tema</span>
              <select className="select" value={manabiCategory} onChange={(event) => setManabiCategory(event.target.value as ManabiNewsCategory | '')}>
                <option value="">Todos los incidentes de prensa</option>
                {Array.from(new Set(news.map(item => item.category))).map((value) => (
                  <option key={value} value={value}>{newsCategoryLabels[value]}</option>
                ))}
              </select>
            </label>
          )}
          <fieldset className="map-panel__report-filters">
            <legend>Reportes ciudadanos</legend>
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
          </fieldset>
        </aside>}
      </div>

      {!specialView && !nationalOverview && !overviewTitle && showManabi && (
        <div className="stack">
          <p className="field__hint">
            Consulta la fecha de cada reporte y el{' '}
            <a href="https://www.ecu911.gob.ec/consulta-de-vias/" target="_blank" rel="noreferrer">estado vial oficial de ECU 911</a>{' '}
            antes de viajar.
          </p>
          {filteredNews.length > 0 ? <ManabiNewsIndex items={filteredNews} /> : <p className="field__hint" role="status">No hay noticias cargadas para esta categoría.</p>}
        </div>
      )}

      {!specialView && !nationalOverview && !overviewTitle && showMonitoring && (
        <div className="stack">
          <p className="field__hint">Consulta el corte de cada ficha. La cobertura de ayuda y el nivel actual de los ríos requieren confirmación.</p>
          <ManabiNewsIndex items={communityContext} heading="Consultar seguimiento y solicitudes de ayuda" />
          <Link to="/ayuda">Publicar una necesidad de ayuda</Link>
        </div>
      )}
      {!specialView && !nationalOverview && !overviewTitle && showAid && <>
        <ManabiAidIndex />
        <Link to="/ayuda#apoyo-comunitario">Consultar convocatorias de apoyo en Manta y Montecristi</Link>
      </>}
      {!specialView && !nationalOverview && !overviewTitle && showRequests && (aidUnavailable
        ? <p className="field__hint" role="status">No se pudieron actualizar las solicitudes comunitarias.</p>
        : pendingAid.length > 0 && <ManabiNewsIndex items={pendingAid} heading="Solicitudes abiertas en AlertaViva" />)}

      {!mantaSectorsOnly && !nationalOverview && <section className="section" aria-labelledby="map-list-title">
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
      </section>}
    </div>
  )
}
