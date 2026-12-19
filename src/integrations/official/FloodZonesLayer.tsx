import { useEffect, useState } from 'react'
import type { LatLngBoundsLiteral, LeafletEventHandlerFnMap } from 'leaflet'
import { ImageOverlay, WMSTileLayer, useMap } from 'react-leaflet'
import { magWmsUrl } from './risk'
import { hourlyRefreshMs, subscribeToRefresh } from '../refresh'

export type ZoneStatus = 'overview' | 'loading' | 'ready' | 'backup'

const overview: LatLngBoundsLiteral = [[-5.615985819155334, -81.5625], [2.8113711933311296, -73.125]]
const wmsBounds: LatLngBoundsLiteral = [[-5.1, -81.3], [1.7, -75]]
const wmsParams = { layers: 'inundacion', format: 'image/png', transparent: true, version: '1.3.0' }

function DetailedTiles({ revision, onStatus }: { revision: number; onStatus: (status: ZoneStatus) => void }) {
  const [ready, setReady] = useState(false)
  const [events] = useState<LeafletEventHandlerFnMap>(() => {
    let loaded = 0
    let failed = false
    return {
      loading() {
        onStatus('loading')
        setReady(false)
        loaded = 0
        failed = false
      },
      tileload() { loaded += 1 },
      tileerror() { failed = true },
      load() {
        const complete = !failed && loaded > 0
        setReady(complete)
        onStatus(complete ? 'ready' : 'backup')
      },
    }
  })

  return <>
    <ImageOverlay url="/maps/mag-susceptibilidad-2024.png" bounds={overview} opacity={ready ? 0 : 0.63}
      className="flood-mag-overview" interactive={false} />
    <WMSTileLayer url={`${magWmsUrl}?capa=inundacion&av_hora=${revision}`} params={wmsParams}
      opacity={ready ? 0.7 : 0} bounds={wmsBounds} zIndex={220} eventHandlers={events}
      updateWhenIdle updateWhenZooming={false} keepBuffer={1} noWrap
      attribution="<a href='https://agroprotege.agricultura.gob.ec/mapa/'>MAG Ecuador · 2024</a>" />
  </>
}

export function FloodZonesLayer({ onStatus }: { onStatus: (status: ZoneStatus) => void }) {
  const map = useMap()
  const [detailed, setDetailed] = useState(() => map.getZoom() >= 7)
  const [revision, setRevision] = useState(() => Math.floor(Date.now() / hourlyRefreshMs))

  useEffect(() => {
    const updateMode = () => {
      const detail = map.getZoom() >= 7 && map.getBounds().intersects(wmsBounds)
      setDetailed(detail)
      if (!detail) onStatus('overview')
    }
    updateMode()
    map.on('moveend', updateMode)
    const unsubscribe = subscribeToRefresh(() => setRevision(Math.floor(Date.now() / hourlyRefreshMs)))
    return () => {
      map.off('moveend', updateMode)
      unsubscribe()
    }
  }, [map, onStatus])

  return detailed ? <DetailedTiles key={revision} revision={revision} onStatus={onStatus} /> :
    <ImageOverlay url="/maps/mag-susceptibilidad-2024.png" bounds={overview} opacity={0.63}
      className="flood-mag-overview" interactive={false} />
}
