import { useEffect, useState } from 'react'
import { CRS, latLngBounds, point, type LatLngBoundsExpression } from 'leaflet'
import { GeoJSON, ImageOverlay, useMap } from 'react-leaflet'
import { fetchFloodZones, fetchOfficialFloodImage, floodZoneColors, type FloodZones } from './risk'
import { subscribeToRefresh } from '../refresh'

export type ZoneStatus = 'zoom' | 'loading' | 'ready' | 'officialImage' | 'empty' | 'error'
type Layer =
  | { id: number; type: 'geojson'; data: FloodZones }
  | { id: number; type: 'image'; url: string; bounds: LatLngBoundsExpression }

export function FloodZonesLayer({ onStatus }: { onStatus: (status: ZoneStatus) => void }) {
  const map = useMap()
  const [layer, setLayer] = useState<Layer | null>(null)
  useEffect(() => {
    let request: AbortController | undefined
    let id = 0
    let timer: number | undefined
    function update() {
      request?.abort()
      window.clearTimeout(timer)
      setLayer(null)
      if (map.getZoom() < 7) {
        onStatus('zoom')
        return
      }
      onStatus('loading')
      timer = window.setTimeout(() => {
        const visible = map.getBounds()
        const box: [number, number, number, number] = [visible.getWest(), visible.getSouth(), visible.getEast(), visible.getNorth()]
        const controller = new AbortController()
        request = controller
        const signal = controller.signal
        async function load() {
          if (map.getZoom() >= 10) {
            const data = await fetchFloodZones(box, signal).catch(() => null)
            if (controller.signal.aborted) return
            if (data?.features.length) {
              setLayer({ id: ++id, type: 'geojson', data })
              onStatus('ready')
              return
            }
          }
          const canvas = map.getSize()
          const image = await fetchOfficialFloodImage(box, [canvas.x, canvas.y], signal)
          if (signal.aborted) return
          if (!image) {
            onStatus('empty')
            return
          }
          const { xmin, ymin, xmax, ymax } = image.extent
          setLayer({
            id: ++id,
            type: 'image',
            url: image.href,
            bounds: latLngBounds(
              CRS.EPSG3857.unproject(point(xmin, ymin)),
              CRS.EPSG3857.unproject(point(xmax, ymax)),
            ),
          })
        }
        void load().catch(() => {
          if (!signal.aborted) onStatus('error')
        })
      }, 250)
    }
    update()
    const unsubscribe = subscribeToRefresh(update)
    map.on('moveend', update)
    return () => {
      request?.abort()
      window.clearTimeout(timer)
      map.off('moveend', update)
      unsubscribe()
    }
  }, [map, onStatus])

  if (!layer) return null
  if (layer.type === 'image') return <ImageOverlay
    key={layer.id}
    url={layer.url}
    bounds={layer.bounds}
    opacity={0.55}
    eventHandlers={{ load: () => onStatus('officialImage'), error: () => onStatus('error') }}
  />
  return <GeoJSON
    key={layer.id}
    data={layer.data}
    interactive={false}
    style={feature => ({
      color: '#713f12',
      fillColor: feature ? floodZoneColors[feature.properties.sui as keyof typeof floodZoneColors] : undefined,
      weight: 1,
      fillOpacity: 0.35,
    })}
  />
}
