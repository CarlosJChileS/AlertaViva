import { useEffect } from 'react'
import { divIcon, type LatLngTuple } from 'leaflet'
import { Marker, Popup, useMap } from 'react-leaflet'

const icon = divIcon({ className: 'device-location-marker', iconSize: [22, 22] })

export function DeviceLocationMarker({ position, center = false }: { position: LatLngTuple; center?: boolean }) {
  const map = useMap()
  useEffect(() => {
    if (center) map.setView(position, Math.max(map.getZoom(), 13), { animate: false })
  }, [center, map, position])

  return <Marker position={position} icon={icon} title="Tu ubicación aproximada" zIndexOffset={500}>
    <Popup>Tu ubicación aproximada</Popup>
  </Marker>
}
