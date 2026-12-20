import { createContext, useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Construction, Droplet, House, Package } from 'lucide-react'
import L, { type DivIcon, type LatLngTuple, type Marker as LeafletMarker, type Point } from 'leaflet'
import { Marker, Popup, useMapEvents } from 'react-leaflet'

type Topic = 'roads' | 'floods' | 'shelters' | 'supplies'
const symbols = { roads: Construction, floods: Droplet, shelters: House, supplies: Package }

type MapPointProps = {
  position: LatLngTuple
  icon: DivIcon
  title: string
  topic?: Topic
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
  return [...new Set(points.flatMap(point => point.topic ?? []))]
}

function groupSize(points: RegisteredPoint[]) {
  return Math.max(36, groupTopics(points).length * 16 + 12)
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
  const glyphs = groupTopics(points).map(topic => {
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

function DisplayPoint({ points }: { points: RegisteredPoint[] }) {
  const [anchor] = points
  const multiple = points.length > 1
  const title = multiple ? `${points.length} avisos en esta zona` : anchor.title
  const marker = useRef<LeafletMarker>(null)
  const autoOpen = points.some(point => point.autoOpen)
  useEffect(() => {
    if (autoOpen) marker.current?.openPopup()
  }, [autoOpen])

  return <Marker ref={marker} position={anchor.position} icon={multiple ? groupIcon(points) : anchor.icon}
    zIndexOffset={anchor.priority} title={title} alt={title}>
    <Popup maxHeight={245} maxWidth={250} minWidth={150}>
      {multiple ? <div className="news-details news-group">
        <p><strong>{title}</strong></p>
        {points.map(point => <details key={point.id} open={point.autoOpen || undefined}>
          <summary>{point.title}</summary>
          {point.children}
        </details>)}
      </div> : anchor.children}
    </Popup>
  </Marker>
}

export function GroupedMapPoints({ children }: { children: ReactNode }) {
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
    {groups.map(({ points: entries }) => <DisplayPoint key={entries.map(entry => entry.id).join(',')} points={entries} />)}
  </PointRegistry.Provider>
}
