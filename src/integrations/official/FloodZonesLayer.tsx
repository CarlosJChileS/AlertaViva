import { useEffect, useState } from 'react'
import { GeoJSON, useMap } from 'react-leaflet'
import { fetchFloodZones, type FloodZones } from './risk'

export type ZoneStatus = 'zoom' | 'loading' | 'ready' | 'empty' | 'error'

export function FloodZonesLayer({ onStatus }: { onStatus: (status: ZoneStatus) => void }) {
  const map = useMap()
  const [layer, setLayer] = useState<{ id: number; data: FloodZones } | null>(null)
  useEffect(() => {
    let request: AbortController | undefined
    let id = 0
    let timer: number | undefined
    function update() {
      request?.abort()
      window.clearTimeout(timer)
      setLayer(null)
      if (map.getZoom() < 9) {
        onStatus('zoom')
        return
      }
      onStatus('loading')
      timer = window.setTimeout(() => {
        const bounds = map.getBounds()
        const controller = new AbortController()
        request = controller
        void fetchFloodZones([bounds.getWest(), bounds.getSouth(), bounds.getEast(), bounds.getNorth()], controller.signal)
          .then(data => {
            if (controller.signal.aborted) return
            setLayer({ id: ++id, data })
            onStatus(data.features.length ? 'ready' : 'empty')
          }).catch(() => {
            if (!controller.signal.aborted) onStatus('error')
          })
      }, 250)
    }
    update()
    map.on('moveend', update)
    return () => {
      request?.abort()
      window.clearTimeout(timer)
      map.off('moveend', update)
    }
  }, [map, onStatus])

  return layer ? <GeoJSON
    key={layer.id}
    data={layer.data}
    interactive={false}
    style={{ color: '#5b21b6', weight: 1.4, fillOpacity: 0.22, dashArray: '4 3' }}
  /> : null
}
