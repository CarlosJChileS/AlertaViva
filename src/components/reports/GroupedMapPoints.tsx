import { createContext, useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Construction, Droplet, House, Package, ShieldAlert, MapPin, X, type LucideIcon } from 'lucide-react'
import L, { type DivIcon, type LatLngTuple, type Marker as LeafletMarker, type Point } from 'leaflet'
import { Marker, Popup, useMap, useMapEvents } from 'react-leaflet'

import { useDeviceLocation } from '@/integrations/useDeviceLocation'
import { rankByDistance } from '@/integrations/aidDistance'
import '@/styles/map-topics.css'

type Topic = 'roads' | 'floods' | 'shelters' | 'supplies' | 'official'
const symbols = { roads: Construction, floods: Droplet, shelters: House, supplies: Package, official: ShieldAlert }
const topicLabels = { roads: 'Vías', floods: 'Inundaciones', shelters: 'Refugios', supplies: 'Acopios', official: 'Avisos oficiales' }

type MapPointProps = {
  position: LatLngTuple
  icon: DivIcon
  title: string
  topic?: Topic
  symbol?: LucideIcon
  status?: string
  date?: string
  color?: string
  priority?: number
  autoOpen?: boolean
  children: ReactNode
}
type RegisteredPoint = MapPointProps & { id: string }
type Group = { points: RegisteredPoint[]; pixel: Point }
const PointRegistry = createContext<(point: RegisteredPoint) => () => void>(() => () => {})

export function GroupedMapPoint(props: MapPointProps) {
  const register = useContext(PointRegistry)
  const id = useId()
  useEffect(() => register({ ...props, id }), [register, id, props])
  return null
}

function groupTopics(points: RegisteredPoint[]) {
  const counts = new Map<Topic, number>()
  for (const { topic } of points) {
    if (topic) counts.set(topic, (counts.get(topic) ?? 0) + 1)
  }
  return [...counts].sort(([left, a], [right, b]) => Number(right === 'official') - Number(left === 'official') || b - a).map(([topic]) => topic)
}

function groupSize(points: RegisteredPoint[]) {
  return Math.max(36, Math.min(2, groupTopics(points).length) * 16 + 12)
}

function overlaps(left: Group, right: Group) {
  function bounds({ points, pixel }: Group) {
    const size = groupSize(points)
    const options = points[0].icon.options
    const dimensions = points.length === 1 ? L.point(options.iconSize ?? [28, 28]) : L.point(size, size)
    const anchor = points.length === 1 && options.iconAnchor ? L.point(options.iconAnchor) : dimensions.divideBy(2)
    const origin = pixel.subtract(anchor)
    return L.bounds(origin, origin.add(dimensions))
  }

  return bounds(left).overlaps(bounds(right))
}

function groupIcon(points: RegisteredPoint[]) {
  const size = groupSize(points)
  const glyphs = groupTopics(points).slice(0, 2).map(topic => {
    const Icon = symbols[topic]
    return renderToStaticMarkup(<Icon size={12} aria-hidden="true" />)
  }).join('')
  const colors = new Map<string, number>()
  for (const { color = '#0f766e' } of points) colors.set(color, (colors.get(color) ?? 0) + 1)
  let start = 0
  const segments = [...colors].map(([color, count]) => {
    const end = start + count * 100 / points.length
    const segment = `${color} ${start}% ${end}%`
    start = end
    return segment
  })
  return L.divIcon({
    className: 'news-marker news-marker--group',
    html: `<span class="news-marker__ring news-marker__ring--topics" aria-hidden="true" style="background:conic-gradient(${segments.join(',')})"><span><span class="news-marker__topics">${glyphs}</span>${points.length}</span></span>`,
    iconSize: [size, size], iconAnchor: [size / 2, size / 2], popupAnchor: [0, -size / 2],
  })
}

const shortDate = new Intl.DateTimeFormat('es-EC', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })

function PointRecords({ points }: { points: RegisteredPoint[] }) {
  const { position } = useDeviceLocation()
  const ordered = rankByDistance(points, position, point => ({ latitude: point.position[0], longitude: point.position[1] }))
  return <div className="news-details news-group">
    {ordered.map(({ entry: point }) => {
      const Icon = point.symbol ?? (point.topic ? symbols[point.topic] : MapPin)
      const date = point.date?.slice(0, 10)
      const showDate = date && Number.isFinite(Date.parse(date))
      return <details key={point.id} open={point.autoOpen || undefined}>
        <summary>
          <Icon aria-hidden="true" size={19} />
          <span>
            <strong>{point.title}</strong>
            {(point.status || showDate) && <small>
              {point.status}{point.status && showDate ? ' · ' : ''}
              {showDate && <time dateTime={date}>{shortDate.format(new Date(date))}</time>}
            </small>}
          </span>
        </summary>
        <div className="map-record__detail">{point.children}</div>
      </details>
    })}
  </div>
}

function DisplayPoint({ points, mobile }: { points: RegisteredPoint[]; mobile: boolean }) {
  const map = useMap()
  const [anchor] = points
  const multiple = points.length > 1
  const sheet = multiple && mobile
  const title = multiple ? `${points.length} avisos en esta zona` : anchor.title
  const categories = multiple ? groupTopics(points).map(topic => topicLabels[topic]) : []
  const markerTitle = categories.length ? `${title} · ${categories.join(', ')}` : title
  const marker = useRef<LeafletMarker>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const heading = useId()
  const [sheetOpen, setSheetOpen] = useState(false)
  const autoOpen = points.some(point => point.autoOpen)
  useEffect(() => {
    if (!autoOpen) return
    if (sheet && dialog.current && !dialog.current.open) {
      dialog.current.showModal()
      setSheetOpen(true)
    } else if (!sheet) marker.current?.openPopup()
  }, [autoOpen, sheet])
  useEffect(() => {
    if (!sheetOpen) return
    const close = () => dialog.current?.close()
    map.on('movestart', close)
    return () => { map.off('movestart', close) }
  }, [map, sheetOpen])

  return <>
    <Marker ref={marker} position={anchor.position} icon={multiple ? groupIcon(points) : anchor.icon}
      zIndexOffset={anchor.priority} title={markerTitle} alt={markerTitle}
      eventHandlers={{ click: () => {
        if (sheet && dialog.current && !dialog.current.open) {
          dialog.current.showModal()
          setSheetOpen(true)
        }
      } }}>
      {!sheet && <Popup maxHeight={245} maxWidth={250} minWidth={150}>
        {multiple ? <><p><strong>{title}</strong></p><PointRecords points={points} /></> : anchor.children}
      </Popup>}
    </Marker>
    {sheet && <dialog ref={dialog} className="map-record-sheet" aria-labelledby={heading}
      onClose={() => {
        setSheetOpen(false)
        marker.current?.getElement()?.focus({ preventScroll: true })
      }}>
      <header>
        <h2 id={heading}>{title}</h2>
        <button type="button" className="button button--secondary" aria-label="Cerrar fichas" autoFocus
          onClick={() => dialog.current?.close()}><X size={20} aria-hidden="true" /></button>
      </header>
      {sheetOpen && <div className="map-record-sheet__list"><PointRecords points={points} /></div>}
    </dialog>}
  </>
}

export function GroupedMapPoints({ children }: { children: ReactNode }) {
  const [mobile, setMobile] = useState(() => window.matchMedia('(max-width: 760px)').matches)
  useEffect(() => {
    const query = window.matchMedia('(max-width: 760px)')
    const update = () => setMobile(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  const [points, setPoints] = useState<RegisteredPoint[]>([])
  const [register] = useState(() => (point: RegisteredPoint) => {
    setPoints(current => [...current, point])
    return () => setPoints(current => current.filter(entry => entry !== point))
  })
  const [, setRevision] = useState(0)
  const map = useMapEvents({ zoomend: () => setRevision(revision => revision + 1) })
  const groups: Group[] = []
  for (const point of [...points].sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0))) {
    const nearest = { points: [point], pixel: map.project(point.position) }
    const existing = groups.find(group => overlaps(group, nearest))
    if (existing) existing.points.push(point)
    else groups.push(nearest)
  }
  // A count badge can be larger than the icon it replaces.
  let left = 0
  while (left < groups.length) {
    const right = groups.findIndex((group, index) => index > left && overlaps(groups[left], group))
    if (right < 0) {
      left++
      continue
    }
    groups[left].points.push(...groups[right].points)
    groups.splice(right, 1)
    left = 0
  }

  return <PointRegistry.Provider value={register}>
    {children}
    {groups.map(({ points: entries }) => <DisplayPoint key={entries.map(entry => entry.id).join(',')} points={entries} mobile={mobile} />)}
  </PointRegistry.Provider>
}
