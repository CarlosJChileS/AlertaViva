import { useEffect, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MapPin } from 'lucide-react'
import L, { type LatLngBounds, type LatLngBoundsExpression, type LatLngBoundsLiteral, type LatLngTuple } from 'leaflet'
import { CircleMarker, MapContainer, TileLayer, useMap, useMapEvents, ZoomControl } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import type { Report } from '@/lib/alertaviva'
import { isAidPoint } from '@/lib/alertaviva'
import { GroupedMapPoint, GroupedMapPoints } from './GroupedMapPoints'
import { AidDirections } from './AidDirections'
import { categoryLabel, CategoryLabel, reportIcons } from '@/components/ui/CategoryLabel'
import { SeverityBadge } from '@/components/ui/SeverityBadge'
import type { Province } from '@/integrations/ecuador'

const ecuadorCenter: LatLngTuple = [-1.75, -79.05]
const manabiInitialBounds: LatLngBoundsLiteral = [[-1.95, -80.92], [0.39, -79.40]]
const severityColors: Record<Report['severity'], string> = {
  low: '#2563eb',
  medium: '#b45309',
  high: '#c2410c',
  critical: '#b91c1c',
}

function CategoryIcon({ category }: { category: Report['category'] }) {
  const Icon = reportIcons[category] ?? MapPin
  return <Icon size={17} aria-hidden="true" />
}

type MapCanvasProps = {
  label: string
  children?: ReactNode
  center?: LatLngTuple
  zoom?: number
  compact?: boolean
  bounds?: LatLngBoundsLiteral
  zoomSnap?: number
}

export function MapCanvas({ label, children, center = ecuadorCenter, zoom = 6, compact, bounds, zoomSnap = 1 }: MapCanvasProps) {
  return (
    <div className={`map-frame${compact ? ' map-frame--compact' : ''}`} role="region" aria-label={label}>
      <MapContainer
        {...(bounds ? { bounds, boundsOptions: { padding: [18, 18], maxZoom: 8 } } : { center, zoom })}
        scrollWheelZoom={false}
        zoomSnap={zoomSnap}
        touchZoom
        zoomControl={false}
      >
        <ZoomControl zoomInTitle="Acercar" zoomOutTitle="Alejar" />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />
        {children}
      </MapContainer>
    </div>
  )
}

export function ReportMap({ reports, compact, children, preciseBounds = false }: {
  reports: Report[]
  compact?: boolean
  children?: ReactNode
  preciseBounds?: boolean
}) {
  return (
    <MapCanvas label="Mapa de reportes ciudadanos" compact={compact} bounds={manabiInitialBounds} zoomSnap={preciseBounds ? 0.25 : 1}>
      <GroupedMapPoints>
        {children}
        {reports.filter(({ latitude, longitude }) => Number.isFinite(latitude) && Number.isFinite(longitude))
          .map((report) => (
            <GroupedMapPoint
              key={report.id}
              position={[report.latitude, report.longitude]}
              title={categoryLabel(report.category)}
              topic={report.category === 'blocked_road' ? 'roads' : report.category === 'community_shelter' ? 'shelters'
                : report.category === 'donation_center' ? 'supplies'
                : ['flood', 'river_overflow', 'flooded_street'].includes(report.category) ? 'floods' : undefined}
              color={isAidPoint(report.category) ? '#047857' : severityColors[report.severity]}
              icon={L.divIcon({
                className: 'news-marker citizen-map-marker',
                html: `<span class="news-marker__symbol" style="background:${isAidPoint(report.category) ? '#047857' : severityColors[report.severity]}">${renderToStaticMarkup(<CategoryIcon category={report.category} />)}</span>`,
                iconSize: [28, 28],
                iconAnchor: [14, 14],
                popupAnchor: [0, -14],
              })}
            >
              <strong><CategoryLabel category={report.category} /></strong>
              <div className="map-popup__severity"><SeverityBadge severity={report.severity} /></div>
              <p>{report.description}</p>
              {isAidPoint(report.category) && report.status === 'verified' && <>
                <p className="field__hint">Ubicación aproximada del reporte comunitario.</p>
                <AidDirections latitude={report.latitude} longitude={report.longitude} name={report.city ?? 'este punto de ayuda'} />
              </>}
              {report.is_demo && <span className="demo-badge">Demostración</span>}
            </GroupedMapPoint>
          ))}
      </GroupedMapPoints>
    </MapCanvas>
  )
}

export function MapBoundsFocus({ bounds }: { bounds?: LatLngBoundsExpression }) {
  const map = useMap()
  useEffect(() => {
    if (!bounds) return
    map.closePopup()
    map.fitBounds(bounds, { padding: [18, 18], maxZoom: 14, animate: false })
  }, [map, bounds])
  return null
}

export function ProvinceMapFocus({ province, bounds }: { province: Province | 'ecuador' | 'continental' | undefined; bounds?: LatLngBounds }) {
  const map = useMap()
  useEffect(() => {
    if (province === 'ecuador') {
      map.fitBounds([[-5.1, -92.1], [1.7, -75]], { padding: [12, 12], maxZoom: 7, animate: false })
    } else if (province === 'continental') {
      map.fitBounds([[-5.1, -81.3], [1.7, -75]], { padding: [16, 16], maxZoom: 8, animate: false })
    } else if (province && bounds) {
      map.fitBounds(bounds, { padding: [18, 18], maxZoom: 10, animate: false })
    } else if (province?.name === 'Galápagos') {
      map.fitBounds([[-1.3, -92], [1.7, -89]], { padding: [16, 16], animate: false })
    } else if (province) {
      map.setView([province.latitude, province.longitude], 8, { animate: false })
    }
  }, [map, province, bounds])
  return null
}

function PickLocation({ point, onPick, disabled }: {
  point: LatLngTuple | null
  onPick: (latitude: number, longitude: number) => void
  disabled: boolean
}) {
  const map = useMap()
  useMapEvents({
    click({ latlng }) {
      if (!disabled) {
        const wrapped = L.latLng(latlng).wrap()
        onPick(wrapped.lat, wrapped.lng)
      }
    },
  })
  useEffect(() => {
    if (point && !map.getBounds().contains(point)) map.panTo(point)
  }, [map, point])
  return point ? <CircleMarker center={point} radius={9} pathOptions={{ color: '#2563eb', fillOpacity: 0.65 }} /> : null
}

export function LocationPicker({ latitude, longitude, onPick, disabled = false }: {
  latitude: number | null
  longitude: number | null
  onPick: (latitude: number, longitude: number) => void
  disabled?: boolean
}) {
  const point: LatLngTuple | null = latitude !== null && longitude !== null &&
    latitude >= -90 && latitude <= 90 && longitude >= -180 && longitude <= 180
    ? [latitude, longitude]
    : null

  return (
    <MapCanvas label="Seleccionar ubicación en el mapa" center={point ?? ecuadorCenter} zoom={point ? 12 : 6} compact>
      <PickLocation point={point} onPick={onPick} disabled={disabled} />
    </MapCanvas>
  )
}
