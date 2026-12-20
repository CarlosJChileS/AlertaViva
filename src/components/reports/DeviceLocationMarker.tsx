import { useEffect } from 'react'
import { divIcon, type LatLngTuple } from 'leaflet'
import { Marker, Popup, useMap } from 'react-leaflet'

const icon = divIcon({ className: 'device-location-marker', iconSize: [22, 22] })

export function DeviceLocationMarker({ position, center = false, focusZoom }: { position: LatLngTuple; center?: boolean; focusZoom?: number }) {
  const map = useMap()
  useEffect(() => {
    if (center) map.setView(position, focusZoom ?? Math.max(map.getZoom(), 13), { animate: false })
  }, [center, focusZoom, map, position])

  return <Marker position={position} icon={icon} title="Tu ubicación aproximada" zIndexOffset={focusZoom ? 0 : 500}>
    <Popup>Tu ubicación aproximada</Popup>
  </Marker>
}
