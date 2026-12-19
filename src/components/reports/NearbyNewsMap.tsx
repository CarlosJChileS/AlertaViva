import { divIcon, latLngBounds, type LatLngTuple } from 'leaflet'
import { Marker, Popup } from 'react-leaflet'
import { MapCanvas } from './ReportMap'
import { DeviceLocationMarker } from './DeviceLocationMarker'

const nearbyNewsIcon = divIcon({ className: 'news-location-marker news-location-marker--news', iconSize: [18, 18] })

export function NearbyNewsMap({ position, news }: {
  position: LatLngTuple
  news: Array<{ id: string; title: string; latitude: number; longitude: number }>
}) {
  const bounds = latLngBounds([position, ...news.map(({ latitude, longitude }): LatLngTuple => [latitude, longitude])])
  const southWest = bounds.getSouthWest()
  const northEast = bounds.getNorthEast()
  return <MapCanvas label="Mi ubicación y noticias cercanas" bounds={[[southWest.lat, southWest.lng], [northEast.lat, northEast.lng]]} compact>
    <DeviceLocationMarker position={position} />
    {news.map(item => (
      <Marker key={item.id} position={[item.latitude, item.longitude]} icon={nearbyNewsIcon} title={item.title}>
        <Popup>
          <a href={`#noticia-${encodeURIComponent(item.id)}`}>{item.title}</a>
        </Popup>
      </Marker>
    ))}
  </MapCanvas>
}
