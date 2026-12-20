import { useEffect, useRef, useState } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Activity, ArrowUpRight, CircleCheck, CloudLightning, CloudRain, Construction, Droplet, Eye, Flame, HandHeart, MapPin, Mountain, Plug, Sun, TriangleAlert, Waves, type LucideIcon } from 'lucide-react'
import L, { type LatLngTuple, type Map as LeafletMap, type Point } from 'leaflet'
import { FeatureGroup, Marker, Polyline, Popup, useMapEvents } from 'react-leaflet'
import type { ManabiNewsCategory, ManabiNewsItem } from '@/integrations/news/manabi'
import { SourceMedia } from '@/components/media/SourceMedia'
import { AidSituation } from './AidSituation'
import { NewsFollowUp } from './NewsFollowUp'
import { nationalRoads, roadSources, roadStatuses } from '@/integrations/nationalRoads'
import { Link } from 'react-router-dom'

export const newsCategoryLabels: Record<ManabiNewsCategory, string> = {
  rain: 'Lluvias',
  bridge: 'Puentes',
  road: 'Vías',
  flood: 'Inundaciones',
  overflow: 'Desbordamientos reportados',
  landslide: 'Deslizamientos',
  river: 'Ríos en aumento',
  watch: 'Sectores en seguimiento',
  aidGap: 'Necesidades o acceso difícil',
  service: 'Servicios afectados',
  coast: 'Oleaje',
  earthquake: 'Sismos',
  volcanic: 'Actividad volcánica',
  wildfire: 'Incendios forestales',
  tsunami: 'Tsunami',
  storm: 'Tormentas',
  drought: 'Sequía',
  other: 'Otros incidentes',
}

export const newsCategoryColors: Record<ManabiNewsCategory, string> = {
  rain: '#4338ca',
  bridge: '#854d0e',
  road: '#b91c1c',
  flood: '#0369a1',
  overflow: '#5b21b6',
  landslide: '#9a3412',
  river: '#0e7490',
  watch: '#b45309',
  aidGap: '#7e22ce',
  service: '#475569',
  coast: '#0f766e',
  earthquake: '#86198f',
  volcanic: '#9a4d13',
  wildfire: '#b93815',
  tsunami: '#155e75',
  storm: '#4338ca',
  drought: '#854d0e',
  other: '#006654',
}

const newsCategoryIcons: Record<ManabiNewsCategory, LucideIcon> = {
  rain: CloudRain, bridge: Construction, road: Construction, flood: Droplet, overflow: Waves, landslide: Mountain,
  river: ArrowUpRight, watch: Eye, aidGap: HandHeart, service: Plug, coast: Waves, earthquake: Activity,
  volcanic: Mountain, wildfire: Flame, tsunami: TriangleAlert, storm: CloudLightning, drought: Sun, other: MapPin,
}

function NewsCategoryIcon({ category }: { category: ManabiNewsCategory }) {
  const Icon = newsCategoryIcons[category]
  return <Icon size={14} aria-hidden="true" />
}
const timeZone = 'America/Guayaquil'
const calendar = new Intl.DateTimeFormat('sv-SE', { timeZone, dateStyle: 'short' })
const dateLabel = new Intl.DateTimeFormat('es-EC', { timeZone, dateStyle: 'medium' })
const dayInMilliseconds = 86_400_000
const markerSpacing = 33

type ProjectedNews = { item: ManabiNewsItem; position: LatLngTuple; pixel: Point }

function groupNearbyNews(items: readonly ManabiNewsItem[], map: LeafletMap, zoom: number, selectedId?: string | null) {
  const groups: ProjectedNews[][] = []
  for (const item of items) {
    const position: LatLngTuple = [item.latitude, item.longitude]
    const pixel = map.project(position, zoom)
    const projected = { item, position, pixel }
    // Compare against the visible anchor so a chain cannot merge distant subjects.
    const group = item.id === selectedId ? undefined : groups.find(([anchor]) =>
      anchor.item.id !== selectedId && anchor.pixel.distanceTo(pixel) < markerSpacing)
    if (group) group.push(projected)
    else groups.push([projected])
  }
  return groups
}

function parseDate(value: string) {
  return new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T12:00:00-05:00` : value)
}

function isArchive(item: ManabiNewsItem) {
  if (item.origin === 'request') return false
  const date = parseDate(item.eventDate || item.publishedAt)
  if (Number.isNaN(date.valueOf())) return false
  const age = Date.parse(calendar.format(new Date())) - Date.parse(calendar.format(date))
  return age > 14 * dayInMilliseconds
}

function displayDate(value: string) {
  const date = parseDate(value)
  return Number.isNaN(date.valueOf()) ? value : dateLabel.format(date)
}

function icon(category: ManabiNewsCategory, archive: boolean, aidStatus?: 'missing' | 'received', reopened = false) {
  const color = aidStatus === 'missing' ? '#7e22ce' : (aidStatus === 'received' || reopened) ? '#047857' : newsCategoryColors[category]
  const Icon = aidStatus === 'missing' ? HandHeart : (aidStatus === 'received' || reopened) ? CircleCheck : newsCategoryIcons[category]
  return L.divIcon({
    className: `news-marker${archive ? ' news-marker--archive' : ''}`,
    html: `<span class="news-marker__symbol" style="background:${color}">${renderToStaticMarkup(<Icon size={18} aria-hidden="true" />)}</span>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -14],
  })
}

function groupIcon(items: readonly ManabiNewsItem[]) {
  const counts = new Map<string, number>()
  for (const { category } of items) {
    const color = newsCategoryColors[category]
    counts.set(color, (counts.get(color) ?? 0) + 1)
  }
  let start = 0
  const segments = [...counts].map(([color, count]) => {
    const end = start + count * 100 / items.length
    const segment = `${color} ${start}% ${end}%`
    start = end
    return segment
  })
  return L.divIcon({
    className: `news-marker news-marker--group${items.every(isArchive) ? ' news-marker--archive' : ''}`,
    html: `<span class="news-marker__ring" aria-hidden="true" style="background:conic-gradient(${segments.join(',')})"><span>${items.length}</span></span>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -15],
  })
}

function tracePositions(item: ManabiNewsItem) {
  return item.geometry?.coordinates.map(([longitude, latitude]): LatLngTuple => [latitude, longitude])
}

function NewsDetails({ item, onShowGeometry }: { item: ManabiNewsItem; onShowGeometry?: () => void }) {
  const needsReview = item.relevanceThrough && calendar.format(new Date()) > item.relevanceThrough
  const roadNotice = nationalRoads.find(road => road[6] === item.id)
  return (
    <div className="news-details">
      <p className="news-source-tag" style={{ color: newsCategoryColors[item.category] }}><NewsCategoryIcon category={item.category} />{' '}{item.origin === 'official' ? 'Fuente oficial' : item.origin === 'community' ? 'Solicitud documentada' : item.origin === 'request' ? 'Solicitud en AlertaViva' : 'Prensa'}{isArchive(item) ? ' · Archivo' : ''} · {newsCategoryLabels[item.category]}</p>
      <p><strong>{item.title}</strong></p>
      {roadNotice && <p><strong>{roadStatuses[roadNotice[2]]}</strong> · <a href={roadSources[roadNotice[4]].url} target="_blank" rel="noreferrer">{roadSources[roadNotice[4]].name}</a></p>}
      {item.reviewed && <p>Verificada por AlertaViva</p>}
      {onShowGeometry && <button type="button" className="button button--secondary" onClick={onShowGeometry}>Acercar al trazado</button>}
      <p>{item.summary}</p>
      <NewsFollowUp id={item.id} />
      <AidSituation item={item} />
      {item.requestedSupplies?.length || item.needs?.length || item.aidReceived?.length ? (
        <Link to={`/mapa?red=${encodeURIComponent(item.id)}`}>Ver ficha de asistencia en el mapa</Link>
      ) : null}
      <p>{item.canton} · {item.geometry ? 'Trazado de referencia' : 'Punto aproximado'}</p>
      {item.geometryNote && <p>{item.geometryNote}</p>}
      {needsReview && <p>Estado actual pendiente de revisión.</p>}
      {item.eventDate && <p>Suceso <time dateTime={item.eventDate}>{displayDate(item.eventDate)}</time></p>}
      <p>Publicación <time dateTime={item.publishedAt}>{displayDate(item.publishedAt)}</time></p>
      <ul className="news-sources">
        {item.sources.map(({ label, url }) => <li key={url}><a href={url} target="_blank" rel="noreferrer">Leer en {label}</a></li>)}
      </ul>
      <SourceMedia links={item.media} />
    </div>
  )
}

export function ManabiNewsIndex({ items, heading = 'Consultar noticias de Manabí' }: { items: readonly ManabiNewsItem[]; heading?: string }) {
  return (
    <details className="news-index">
      <summary>{heading} ({items.length})</summary>
      <ul>{items.map((item) => <li key={item.id}><NewsDetails item={item} /></li>)}</ul>
    </details>
  )
}

export function ManabiCategoryLegend({ items, showAid = false }: { items: readonly ManabiNewsItem[]; showAid?: boolean }) {
  const categories = new Set(items.map(item => item.category))
  return <div className="map-legend map-legend--categories" role="group" aria-label="Colores del mapa">
    {[...categories].map(category => (
      <span key={category} style={{ color: newsCategoryColors[category] }}><NewsCategoryIcon category={category} /><span>{newsCategoryLabels[category]}</span></span>
    ))}
    {showAid && <span><span className="map-color-swatch" aria-hidden="true" style={{ backgroundColor: '#1e40af' }} />Alojamientos temporales</span>}
    {showAid && <span><span className="map-color-swatch" aria-hidden="true" style={{ backgroundColor: '#047857' }} />Centros de acopio</span>}
  </div>
}

export function ManabiNewsLayer({ items, focusRequest, selectedId, groupIcons = false, sectorAid = false }: {
  items: readonly ManabiNewsItem[]
  focusRequest: number
  selectedId?: string | null
  groupIcons?: boolean
  sectorAid?: boolean
}) {
  const map = useMapEvents({ zoomend: () => {
    setZoom(map.getZoom())
    setExpandedGroup(null)
  } })
  const [zoom, setZoom] = useState(() => map.getZoom())
  const [expandedGroup, setExpandedGroup] = useState<string | null>(null)
  const appliedFocus = useRef(0)
  useEffect(() => {
    if (!focusRequest) {
      appliedFocus.current = 0
      return
    }
    if (!items.length || appliedFocus.current === focusRequest) return
    appliedFocus.current = focusRequest
    const bounds = L.latLngBounds(items.map(({ latitude, longitude }) => [latitude, longitude]))
    for (const { geometry } of items) {
      geometry?.coordinates.forEach(([longitude, latitude]) => bounds.extend([latitude, longitude]))
    }
    map.fitBounds(bounds.pad(0.13), { padding: [24, 24], maxZoom: 12, animate: false })
  }, [focusRequest, items, map])

  function showGeometry(item: ManabiNewsItem) {
    const positions = tracePositions(item)
    if (!positions || positions.length < 2) return undefined
    return () => {
      map.closePopup()
      map.fitBounds(positions, { padding: [40, 40], maxZoom: 18, animate: false })
    }
  }

  function markerIcon(item: ManabiNewsItem) {
    const reopened = nationalRoads.some(road => road[6] === item.id && road[2] === 'reopened')
    return icon(item.category, isArchive(item), sectorAid ? item.needs?.length ? 'missing' : 'received' : undefined, reopened)
  }

  return (
    <>
      {items.map((item) => {
        const positions = tracePositions(item)
        if (!positions || positions.length < 2) return null
        return (
          <FeatureGroup key={item.id}>
            <Polyline positions={positions} interactive={false} pathOptions={{ color: 'white', weight: 7, opacity: 0.88 }} />
            <Polyline positions={positions} pathOptions={{ className: `news-route news-route--${item.id}`, color: newsCategoryColors[item.category], dashArray: '8 5', weight: 4 }}>
              <Popup maxHeight={175} maxWidth={230}><NewsDetails item={item} /></Popup>
            </Polyline>
          </FeatureGroup>
        )
      })}
      {groupNearbyNews(items, map, zoom, selectedId).map(([first, ...neighbors]) => {
        const { item, position } = first
        const prefix = item.origin ? newsCategoryLabels[item.category] : 'Prensa'
        if (neighbors.length === 0) {
          return (
            <Marker key={item.id} position={position} icon={markerIcon(item)}
              title={`${prefix}: ${item.title}`} alt={`${prefix}: ${item.title}`} zIndexOffset={item.id === selectedId ? 200 : 100}>
              <Popup maxHeight={175} maxWidth={230}><NewsDetails item={item} onShowGeometry={showGeometry(item)} /></Popup>
            </Marker>
          )
        }

        const group = [first, ...neighbors]
        const groupId = group.map((member) => member.item.id).join(',')
        if (!groupIcons || expandedGroup === groupId) {
          const iconsPerRing = 10
          return (
            <FeatureGroup key={groupId}>
              {group.map(({ item: entry, position: original }, index) => {
                const ring = Math.floor(index / iconsPerRing)
                const count = Math.min(group.length - ring * iconsPerRing, iconsPerRing)
                const angle = 2 * Math.PI * (index % iconsPerRing) / count - Math.PI / 2
                const radius = Math.max(40, count * 5.5) + ring * 36
                const display = map.unproject(first.pixel.add(L.point(radius * Math.cos(angle), radius * Math.sin(angle))), zoom)
                const label = `${newsCategoryLabels[entry.category]}: ${entry.title}`
                return (
                  <FeatureGroup key={entry.id}>
                    <Polyline positions={[original, display]} interactive={false} pathOptions={{ color: '#475569', weight: 1, opacity: .8 }} />
                    <Marker position={display} icon={markerIcon(entry)} title={label} alt={label} zIndexOffset={350}>
                      <Popup maxHeight={175} maxWidth={230}><NewsDetails item={entry} onShowGeometry={showGeometry(entry)} /></Popup>
                    </Marker>
                  </FeatureGroup>
                )
              })}
              {groupIcons && <Marker position={position} icon={groupIcon(group.map(member => member.item))} title="Volver a agrupar íconos"
                eventHandlers={{ click: () => setExpandedGroup(null) }} />}
            </FeatureGroup>
          )
        }
        const bounds = L.latLngBounds(group.map((member) => member.position))
        const canZoom = zoom < 18 && !bounds.getSouthWest().equals(bounds.getNorthEast())
        const title = `${group.length} registros del mapa`
        return (
          <Marker
            key={groupId}
            position={position}
            icon={groupIcon(group.map((member) => member.item))}
            title={title}
            zIndexOffset={100}
          >
            <Popup maxHeight={175} maxWidth={230}>
              <div className="news-details news-group">
                <p className="news-source-tag">{title}</p>
                <button type="button" className="button button--secondary" onClick={() => {
                  map.closePopup()
                  setExpandedGroup(groupId)
                }}>Separar íconos</button>
                {canZoom && <button type="button" className="button button--secondary" onClick={() => {
                  map.closePopup()
                  map.fitBounds(bounds, { padding: [44, 44], maxZoom: 18, animate: false })
                }}>Acercar al grupo</button>}
                {group.map(({ item: entry }) => (
                  <details key={entry.id}>
                    <summary>{entry.title}</summary>
                    <NewsDetails item={entry} onShowGeometry={showGeometry(entry)} />
                  </details>
                ))}
              </div>
            </Popup>
          </Marker>
        )
      })}
    </>
  )
}
