import { useEffect, useRef } from 'react'
import type { LatLngTuple } from 'leaflet'
import { CircleMarker, Polyline, Popup, useMap } from 'react-leaflet'
import { aidSupplyLabels, type findAidConnections } from '@/integrations/official/aidConnections'
import type { ManabiNewsItem } from '@/integrations/news/manabi'

export function AidConnectionsLayer({ need, connections, focus }: {
  need: ManabiNewsItem
  connections: ReturnType<typeof findAidConnections>
  focus: boolean
}) {
  const map = useMap()
  const origin: LatLngTuple = [need.latitude, need.longitude]
  const lastFocus = useRef('')

  useEffect(() => {
    if (!focus) {
      lastFocus.current = ''
      return
    }
    const key = [need.id, need.latitude, need.longitude, ...connections.map(({ point }) => point.id)].join(':')
    if (key === lastFocus.current) return
    lastFocus.current = key
    map.closePopup()
    map.fitBounds([[need.latitude, need.longitude], ...connections.map(({ point }): LatLngTuple => [point.latitude, point.longitude])],
      { padding: [32, 32], maxZoom: 15, animate: false })
  }, [connections, focus, map, need.id, need.latitude, need.longitude])

  return (
    <>
      <CircleMarker center={origin} radius={20} interactive={false}
        pathOptions={{ color: '#6d28d9', fill: false, opacity: .8, weight: 2 }} />
      {connections.map(({ point, supplies }) => (
        <Polyline key={point.id} positions={[origin, [point.latitude, point.longitude]]} className="aid-connection"
          pathOptions={{ color: '#6d28d9', dashArray: '2 7', weight: 4 }}>
          <Popup maxWidth={230}>
            <strong>{point.name}</strong>
            <p>{supplies.map(supply => aidSupplyLabels[supply]).join(', ')}</p>
            <p>Coincidencia de insumos. Confirma recepción y coordinación con el centro.</p>
          </Popup>
        </Polyline>
      ))}
    </>
  )
}
