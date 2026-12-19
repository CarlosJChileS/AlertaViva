import L from 'leaflet'
import { Marker, Popup } from 'react-leaflet'
import { provinces } from '@/integrations/ecuador'
import { mantaRoads, nationalRoads, roadSources, roadStatuses } from '@/integrations/nationalRoads'

type RoadReference = { name: string; state: string; detail: string; source?: string; note: string }

export function RoadReferenceLayer({ province, matches }: {
  province?: string
  matches: (text: string) => boolean
}) {
  return provinces.filter(area => !province || area.name === province).map(area => {
    const national: RoadReference[] = nationalRoads
      .filter(([name, road, , detail, , alternate, incident]) =>
        name === area.name && !incident && matches([name, road, detail, alternate].join(' ')))
      .map(([, name, state, detail, source, alternate]) => ({
        name, state: roadStatuses[state], source: roadSources[source].url, note: roadSources[source].name,
        detail: alternate ? `${detail} Alternativa en ese reporte: ${alternate}.` : detail,
      }))
    const local: RoadReference[] = area.name === 'Manabí'
      ? mantaRoads.filter(road => !road.incident && matches(`Manabí Manta ${road.name} ${road.detail}`))
        .map(road => ({ name: road.name, state: road.status, detail: road.detail, source: road.source, note: road.confidence ?? 'Aviso sin corroboración independiente' }))
      : []
    const renderReference = (name: string, city: string, latitude: number, longitude: number, notices: RoadReference[]) => {
      if (!notices.length) return null
      const title = `${name} · ${notices.length} avisos viales por ubicar`
      return (
        <Marker key={name} position={[latitude, longitude]} title={title} alt={title} zIndexOffset={250}
          icon={L.divIcon({
            className: 'road-reference-marker',
            html: `<span aria-hidden="true">↔ ${notices.length}</span>`,
            iconSize: [48, 30], iconAnchor: [24, 15], popupAnchor: [0, -16],
          })}>
          <Popup maxHeight={230} maxWidth={270}>
            <div className="news-details">
              <p><strong>{title}</strong></p>
              <p>{city} es una referencia geográfica. Los avisos de esta lista carecen de un punto confirmado para el incidente.</p>
              {notices.map(road => (
                <details key={road.name}>
                  <summary>{road.name} · {road.state}</summary>
                  <p>{road.detail}</p>
                  {road.source ? <a href={road.source} target="_blank" rel="noreferrer">{road.note}</a> : <p>{road.note}</p>}
                </details>
              ))}
            </div>
          </Popup>
        </Marker>
      )
    }
    return area.name === 'Manabí'
      ? renderReference('Manabí', 'Manta', area.latitude, area.longitude, [...national, ...local])
      : renderReference(area.name, area.city, area.latitude, area.longitude, national)
  })
}
