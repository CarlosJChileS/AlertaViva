import { useEffect, useRef } from 'react'
import type { LatLngTuple } from 'leaflet'
import { useMap } from 'react-leaflet'
import { useSearchParams } from 'react-router-dom'
import type { ManabiNewsItem } from '@/integrations/news/manabi'

export function MapIncidentFocus({ items }: { items: readonly ManabiNewsItem[] }) {
  const map = useMap()
  const [params] = useSearchParams()
  const incidentId = params.get('incidente')
  const item = incidentId ? items.find((candidate) => candidate.id === incidentId) : undefined
  const request = useRef<{ id: string | null; handled: boolean }>({ id: null, handled: false })

  useEffect(() => {
    if (request.current.id !== incidentId) request.current = { id: incidentId, handled: false }
    if (!item || request.current.handled) return
    request.current.handled = true

    const geometry = item.geometry?.coordinates.map(([longitude, latitude]): LatLngTuple => [latitude, longitude])
    if (geometry && geometry.length >= 2) {
      map.fitBounds(geometry, { padding: [40, 40], maxZoom: 18, animate: false })
    } else {
      map.setView([item.latitude, item.longitude], 14, { animate: false })
    }
  }, [incidentId, item, map])

  return null
}
