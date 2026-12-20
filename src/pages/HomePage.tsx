import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDownRight, ArrowRight, Construction, Crosshair, Droplet, HandHeart, House, Layers, List, MapPin, Newspaper, PackageOpen, Phone, Route, ShieldCheck } from 'lucide-react'
import { latLng } from 'leaflet'
import { useMap } from 'react-leaflet'
import {
  listReports,
  subscribeReports,
  type Report,
} from '@/lib/alertaviva'
import { WeatherPanel } from '@/integrations/weather/WeatherPanel'
import { OfficialAlerts } from '@/integrations/official/OfficialAlerts'
import { RainfallStatus } from '@/integrations/official/RainfallStatus'
import { ReportList } from '@/components/reports/ReportList'
import { RoadReferenceLayer } from '@/components/reports/RoadReferenceLayer'
import { ReportMap } from '@/components/reports/ReportMap'
import { DeviceLocationMarker } from '@/components/reports/DeviceLocationMarker'
import { IncidentHeatLayer, IncidentHeatLegend } from '@/components/reports/IncidentHeatLayer'
import { ManabiCategoryLegend, ManabiNewsIndex, ManabiNewsLayer } from '@/components/reports/ManabiNewsLayer'
import { ManabiOutline } from '@/components/reports/ProvinceImpactLayer'
import { manabiCantonArea, ManabiCantonsLayer } from '@/components/reports/ManabiCantonsLayer'
import { CantonSelector, cantonNoticeCounts, ManabiCantonPanel } from '@/components/reports/ManabiCantonPanel'
import { CityAidList, FocusedAidIndex, ManabiAidLayer } from '@/components/reports/ManabiAidPoints'
import { StatePanel } from '@/components/ui/StatePanel'
import '@/styles/home.css'
import { manabiCatalog } from '@/integrations/manabiCatalog'
import { usePublishedNews } from '@/integrations/news/usePublishedNews'
import { manabiAidPoints } from '@/integrations/official/manabiAid'
import { useDeviceLocation } from '@/integrations/useDeviceLocation'
import { usePendingAid } from '@/components/reports/usePendingAid'
import { provinces, searchText } from '@/integrations/ecuador'
import { belongsToMapCity, buildMapCities, type MapCity } from '@/integrations/cityMap'
import { provinceBoundarySource } from '@/integrations/official/provinceImpacts'
import { matchesManabiCanton, type ManabiCantonName } from '@/integrations/official/manabiCantons'
import { distanceFrom } from '@/integrations/aidDistance'

const dateLabel = new Intl.DateTimeFormat('es-EC', { day: 'numeric', month: 'short', timeZone: 'America/Guayaquil' })
const priorityShelters = manabiAidPoints.filter(point => point.kind === 'shelter' && !point.evacuated && !point.closed).slice(0, 3)
const mapTopics = {
  summary: { label: 'Vista por cantones', Icon: List },
  all: { label: 'Todos los puntos', Icon: Layers },
  flood: { label: 'Inundaciones', Icon: Droplet },
  road: { label: 'Vías y puentes', Icon: Construction },
  shelter: { label: 'Refugios', Icon: House },
  donation: { label: 'Acopios', Icon: PackageOpen },
  needs: { label: 'Falta ayuda', Icon: HandHeart },
} as const
type MapTopic = keyof typeof mapTopics

function FocusCity({ city }: { city?: MapCity }) {
  const map = useMap()
  useEffect(() => {
    if (city) {
      map.closePopup()
      map.fitBounds(city.bounds, { padding: [10, 10], maxZoom: 14, animate: false })
    }
  }, [map, city])
  return null
}
const helpLinks = [
  { title: 'Encontrar refugio', description: 'Ubicación y estado reportado', to: '/ayuda?tipo=shelter#puntos-de-ayuda', Icon: House },
  { title: 'Qué hace falta', description: 'Pedidos abiertos para ofrecer ayuda', to: '/ayuda#solicitudes-de-ayuda', Icon: HandHeart },
  { title: 'Dónde donar', description: 'Insumos, puntos y horarios', to: '/ayuda?tipo=donation#puntos-de-ayuda', Icon: PackageOpen },
  { title: 'Estado de las vías', description: 'Cierres y restricciones de tránsito', to: '/vias', Icon: Route },
  { title: 'Guía de prevención', description: 'Prepárate según el riesgo de tu zona', to: '/prevencion', Icon: ShieldCheck },
]

export function HomePage() {
  const published = usePublishedNews()
  const [selectedProvince, setSelectedProvince] = useState('')
  const provinceQuery = encodeURIComponent(selectedProvince)
  const { position, locating, locationError, locate, removeLocation } = useDeviceLocation()
  const pendingAid = usePendingAid()
  const mapItems = useMemo(() => [...manabiCatalog, ...published], [published])
  const recentUpdates = mapItems
    .filter(item => ['flood', 'overflow', 'road', 'landslide'].includes(item.category) || item.aidReceived?.length)
    .sort((left, right) => Date.parse(right.publishedAt) - Date.parse(left.publishedAt))
    .slice(0, 3)
  const center = position ? latLng(position) : null
  const priorityNeeds = pendingAid.items.map(item => ({
    item,
    distance: center?.distanceTo([item.latitude, item.longitude]),
  })).sort((left, right) => center
    ? (left.distance ?? Infinity) - (right.distance ?? Infinity)
    : Date.parse(right.item.publishedAt) - Date.parse(left.item.publishedAt)).slice(0, 3)
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)
  const [showHeat, setShowHeat] = useState(false)
  const [mapTopic, setMapTopic] = useState<MapTopic>('summary')
  const [cityKey, setCityKey] = useState('')
  const [canton, setCanton] = useState<ManabiCantonName>()
  const [focusOnDevice, setFocusOnDevice] = useState(false)
  const cities = useMemo(() => buildMapCities([
    ...manabiAidPoints.map(point => ({ ...point, name: point.location, province: point.province ?? 'Manabí' })),
    ...mapItems.map(item => ({ ...item, name: item.canton, province: item.province ?? 'Manabí' })),
    ...reports.flatMap(report => report.city && report.region ? [{ ...report, name: report.city, province: report.region }] : []),
  ]), [mapItems, reports])
  const city = cities.find(option => option.key === cityKey)
  const nearPosition = !city && focusOnDevice ? position : null
  const showProvince = !city && !nearPosition
  const summaryOnly = mapTopic === 'summary'
  const aidVisible = mapTopic === 'all' || mapTopic === 'summary' || mapTopic === 'shelter' || mapTopic === 'donation'
  const showHeatLayer = showHeat && !city && (mapTopic === 'all' || mapTopic === 'flood')
  const aidKind = mapTopic === 'shelter' || mapTopic === 'donation' ? mapTopic : undefined
  const notices = useMemo(() => [...mapItems, ...pendingAid.items], [mapItems, pendingAid.items])
  const cantonCounts = useMemo(() => cantonNoticeCounts(notices), [notices])
  const mapNotices = notices.filter(item => {
    if (city && !belongsToMapCity(city, item.canton, item.province ?? 'Manabí')) return false
    if (nearPosition && (distanceFrom(nearPosition, item) ?? Infinity) > 15) return false
    if (showProvince && (item.province ?? 'Manabí') !== 'Manabí') return false
    if (showProvince && canton && !matchesManabiCanton(canton, item.canton, item.province ?? 'Manabí')) return false
    if (mapTopic === 'all' || (summaryOnly && canton)) return true
    if (summaryOnly) return ['road', 'bridge', 'flood', 'overflow', 'river'].includes(item.category)
    if (mapTopic === 'flood') return ['flood', 'overflow', 'river'].includes(item.category)
    if (mapTopic === 'road') return ['road', 'bridge'].includes(item.category)
    return mapTopic === 'needs' && (item.origin === 'request' || item.category === 'aidGap' || Boolean(item.needs?.length))
  })
  const mapReports = reports.filter(report => {
    if (city && !belongsToMapCity(city, report.city ?? '', report.region ?? '')) return false
    if (nearPosition && (distanceFrom(nearPosition, report) ?? Infinity) > 15) return false
    if (showProvince && searchText(report.region ?? '') !== 'manabi') return false
    if (showProvince && canton && !matchesManabiCanton(canton, report.city ?? '', report.region ?? '')) return false
    if (mapTopic === 'all' || (summaryOnly && canton)) return true
    if (summaryOnly) return ['blocked_road', 'flood', 'flooded_street', 'river_overflow', 'community_shelter'].includes(report.category)
    if (mapTopic === 'flood') return ['flood', 'flooded_street', 'river_overflow'].includes(report.category)
    if (mapTopic === 'road') return report.category === 'blocked_road'
    return (mapTopic === 'shelter' && report.category === 'community_shelter') ||
      (mapTopic === 'donation' && report.category === 'donation_center')
  })
  const orderedNotices = [...mapNotices].sort((left, right) => Date.parse(right.publishedAt) - Date.parse(left.publishedAt))
  const displayedNotices = showProvince && summaryOnly ? orderedNotices.slice(0, 4) : orderedNotices
  const [error, setError] = useState<string | null>(null)
  const [offline, setOffline] = useState(!navigator.onLine)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  useEffect(() => {
    if (window.location.hash === '#home-map') document.getElementById('home-map')?.scrollIntoView()
  }, [])

  useEffect(() => {
    if (canton) document.getElementById('canton-brief')?.scrollIntoView({ block: 'start' })
  }, [canton])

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
          setReports(data.filter(report => report.status !== 'rejected'))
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
          <h1 id="home-brand">Alertas y emergencias en Ecuador</h1>
          <p>Busca alertas por provincia, ubica refugios y consulta qué ayuda necesita cada comunidad.</p>
          <div className="button-row home-hero__actions">
            <Link className="button home-hero__primary" to="/mapa?provincia=ecuador">Explorar Ecuador <ArrowRight size={17} aria-hidden="true" /></Link>
            <Link className="button button--secondary" to="/reportar">Reportar una afectación</Link>
            <a className="button button--secondary" href="#home-weather-title">Ver alertas y pronóstico</a>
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
      <section className="home-province" aria-labelledby="home-province-title">
        <h2 id="home-province-title" className="section__title">Consulta por provincia</h2>
        <label className="field">
          <span className="field__label">Elige una provincia de Ecuador</span>
          <select className="select" value={selectedProvince} onChange={event => setSelectedProvince(event.target.value)}>
            <option value="">Todo Ecuador</option>
            {provinces.map(({ name }) => <option key={name}>{name}</option>)}
          </select>
        </label>
        <div className="button-row">
          <Link className="button button--secondary" to={`/mapa?provincia=${provinceQuery || 'ecuador'}`}>Mapa</Link>
          <Link className="button button--secondary" to={`/ayuda?tipo=shelter&zona=${provinceQuery}#puntos-de-ayuda`}>Refugios</Link>
          <Link className="button button--secondary" to={`/ayuda?tipo=donation&zona=${provinceQuery}#puntos-de-ayuda`}>Acopios</Link>
          <Link className="button button--secondary" to={`/ayuda?zona=${provinceQuery}#apoyo-comunitario`}>Servicios y apoyo</Link>
          <Link className="button button--secondary" to={`/ayuda?zona=${provinceQuery}#solicitudes-de-ayuda`}>Solicitudes abiertas</Link>
          <Link className="button button--secondary" to={`/voluntariado?provincia=${provinceQuery}`}>Voluntariado</Link>
          <Link className="button button--secondary" to={`/noticias?provincia=${provinceQuery}`}>Noticias</Link>
          <Link className="button button--secondary" to={`/vias?provincia=${provinceQuery}`}>Vías</Link>
          <Link className="button button--secondary" to={`/reportar?provincia=${provinceQuery}`}>Reportar</Link>
        </div>
      </section>

      <div className="home-monitoring">
        <section className="section home-map" id="home-map" aria-labelledby="home-map-title">
          <div className="home-map__title">
            <h2 id="home-map-title" className="section__title">Incidentes recientes en el mapa</h2>
            <Link to="/mapa">Ver todas las capas del mapa</Link>
          </div>
          <div className="button-row">
            <Link className="button button--secondary" to="/mapa?provincia=ecuador">Ver Ecuador por provincias</Link>
            <Link className="button button--secondary" to="/fuentes-oficiales">Geovisores oficiales</Link>
          </div>
          <p className="field__hint">{city ? `${city.name} · ${city.province}`
            : nearPosition ? 'Puntos en un radio de 15 km de tu ubicación.' : 'El contorno marca el límite de Manabí.'}</p>
          <label className="field">
            <span className="field__label"><MapPin size={17} aria-hidden="true" /> Ver por ciudad o cantón</span>
            <select className="select" value={cityKey} onChange={event => {
              setCityKey(event.target.value)
              setCanton(undefined)
              setFocusOnDevice(false)
              if (mapTopic === 'summary') setMapTopic('all')
            }}>
              <option value="">Vista general de Manabí</option>
              {cities.map(option => <option key={option.key} value={option.key}>{option.name} · {option.province}</option>)}
            </select>
          </label>
          {showProvince && summaryOnly && <CantonSelector selected={canton} onSelect={setCanton} />}
          <div className="button-row" role="group" aria-label="Ubicación en el mapa de Inicio">
            <button type="button" className="button button--secondary" disabled={locating}
              onClick={() => locate(() => { setCityKey(''); setCanton(undefined); setFocusOnDevice(true); setMapTopic('all') })}>
              <Crosshair size={17} aria-hidden="true" /> {locating ? 'Buscando ubicación…' : position ? 'Centrar en mi ubicación' : 'Usar mi ubicación'}
            </button>
            {position && <button type="button" className="button button--secondary" disabled={locating} onClick={() => { removeLocation(); setFocusOnDevice(false) }}>Quitar mi ubicación</button>}
          </div>
          {locationError && <p className="field__hint" role="status">{locationError}</p>}
          {position && <p className="field__hint" role="status">El punto azul indica tu ubicación en esta vista.</p>}
          <div className="home-map__topics" role="group" aria-label="Qué mostrar en el mapa">
            {Object.entries(mapTopics).map(([topic, { label, Icon }]) => <button key={topic} type="button"
              className="button button--secondary" data-topic={topic} aria-pressed={mapTopic === topic}
              onClick={() => { setCanton(undefined); setMapTopic(topic as MapTopic) }}>
              <Icon size={17} aria-hidden="true" /> {label}
            </button>)}
          </div>
          {!city && (mapTopic === 'all' || mapTopic === 'flood') && <div className="home-heat-controls">
            <label>
              <input type="checkbox" checked={showHeat} onChange={(event) => setShowHeat(event.target.checked)}
                aria-describedby={showHeat ? 'home-heat-description' : undefined} />
              Mapa de calor de reportes
            </label>
            {showHeat && <IncidentHeatLegend />}
          </div>}
          <p className="field__hint" role="status">
            {summaryOnly && showProvince ? 'Toca un cantón para ver sus avisos, vías y refugios. El número indica los avisos registrados.'
              : city ? `Vista de ${city.name} con iconos individuales. Si dos puntos se superponen, abre sus fichas en la lista.`
              : mapTopic === 'all' ? 'Toca un icono para ver su ficha. Un círculo con número reúne varios avisos cercanos.'
              : `Mostrando ${mapTopics[mapTopic].label.toLowerCase()}. Toca un punto para ver el lugar, la fecha y los detalles disponibles.`}
          </p>
          <a className="home-map__list-link" href={canton && summaryOnly ? '#canton-brief' : '#home-city-points'}>Ver fichas sin acercar</a>
          <ReportMap key={city ? 'city' : nearPosition ? 'nearby' : 'region'} reports={mapReports} preciseBounds>
            {nearPosition && <DeviceLocationMarker position={nearPosition} center />}
            <FocusCity city={city} />
            {showProvince && <ManabiOutline filled={summaryOnly} />}
            {showProvince && <ManabiCantonsLayer selected={canton} counts={cantonCounts}
              showLabels={summaryOnly} onSelect={name => { setMapTopic('summary'); setCanton(name) }} />}
            {showHeatLayer && <IncidentHeatLayer items={mapNotices} reports={mapReports} />}
            <ManabiNewsLayer items={mapNotices} focusRequest={0} individual={Boolean(city)} showTopicIcons={showProvince && summaryOnly} />
            {showProvince && !canton && ['summary', 'all', 'road'].includes(mapTopic) &&
              <RoadReferenceLayer province="Manabí" matches={() => true} />}
            {aidVisible && <ManabiAidLayer kind={summaryOnly && !canton ? 'shelter' : aidKind}
              city={showProvince && canton ? manabiCantonArea(canton) : city} province={showProvince ? 'Manabí' : undefined} near={nearPosition} />}
          </ReportMap>
          {showProvince && <p className="field__hint"><a href={provinceBoundarySource} target="_blank" rel="noreferrer">Fuente del límite provincial · EEQ, DPA 2019</a></p>}
          {showHeatLayer && <p className="field__hint" id="home-heat-description">
            Concentración de publicaciones sobre lluvias y afectaciones con ubicación aproximada. No indica riesgo ni pronóstico de inundación.
          </p>}
          {(summaryOnly || mapTopic === 'all') && <ManabiCategoryLegend items={mapNotices} showAid />}
          {showProvince && summaryOnly && canton ? <ManabiCantonPanel canton={canton} items={notices} />
            : <section className="home-map__details" id="home-city-points" aria-labelledby="home-city-points-title">
            <h3 id="home-city-points-title">{city ? `Puntos de ${city.name}` : nearPosition ? 'Puntos cerca de ti' : 'Avisos recientes de Manabí'}</h3>
            {displayedNotices.length > 0 && <ManabiNewsIndex items={displayedNotices} individual />}
            {city && aidVisible && <CityAidList city={city} kind={aidKind} />}
            {!city && !summaryOnly && aidVisible && <FocusedAidIndex province={showProvince ? 'Manabí' : undefined} near={nearPosition} kind={aidKind} />}
            {!summaryOnly && mapReports.length > 0 && <ReportList reports={mapReports} />}
            {!mapNotices.length && !mapReports.length && !aidKind && <p>No hay avisos en el filtro actual.</p>}
            {showProvince && summaryOnly && <Link to="/mapa?provincia=Manab%C3%AD">Ver todos los avisos y puntos de ayuda de Manabí</Link>}
          </section>}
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
          <section className="home-card" aria-labelledby="home-needs-title">
            <h2 id="home-needs-title"><HandHeart size={20} aria-hidden="true" /> Pedidos abiertos</h2>
            {position && priorityNeeds.length > 0 && <p>Ordenados por cercanía a tu ubicación.</p>}
            {pendingAid.unavailable && <p>La última consulta de pedidos no se pudo actualizar.</p>}
            {!pendingAid.unavailable && !pendingAid.loading && priorityNeeds.length === 0 && <p>No hay pedidos abiertos con ubicación en AlertaViva.</p>}
            {pendingAid.loading && <p>Cargando pedidos…</p>}
            {priorityNeeds.length > 0 && <ul className="home-card__list">
              {priorityNeeds.map(({ item, distance }) => (
                <li key={item.id}>
                  <Link to={`/mapa?${item.requestedSupplies?.length ? 'red' : 'incidente'}=${encodeURIComponent(item.id)}`}>
                    <span>
                      <strong>{item.title}</strong>
                      <small>{item.summary}</small>
                      {distance !== undefined && <small>{distance < 1000 ? 'A menos de 1 km' : `A ${Math.round(distance / 1000)} km en línea recta`}</small>}
                    </span>
                    <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>}
            <Link className="home-card__detail" to="/ayuda#solicitudes-de-ayuda">Consultar todos los pedidos <ArrowRight size={16} aria-hidden="true" /></Link>
          </section>
        </div>
      </div>

      <section className="section" aria-labelledby="home-updates-title">
        <div className="home-map__title">
          <h2 id="home-updates-title" className="section__title"><Newspaper size={21} aria-hidden="true" /> Últimas noticias y avisos</h2>
          <Link to="/noticias">Ver todas las noticias</Link>
        </div>
        <div className="home-updates">
          {recentUpdates.map(item => <article className="home-card stack" key={item.id}>
            <p>{item.canton} · <time dateTime={item.publishedAt}>{dateLabel.format(new Date(`${item.publishedAt.slice(0, 10)}T12:00:00-05:00`))}</time></p>
            <h3 className="panel__title">{item.title}</h3>
            <p>{item.summary}</p>
            <div className="button-row">
              <Link to={`/mapa?incidente=${encodeURIComponent(item.id)}`}>Ver en el mapa</Link>
              {item.sources[0] && <a href={item.sources[0].url} target="_blank" rel="noreferrer">Fuente</a>}
            </div>
          </article>)}
        </div>
      </section>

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
            reports={reports.slice(0, 6)}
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
