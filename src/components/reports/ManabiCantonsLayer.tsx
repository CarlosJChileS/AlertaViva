import { useState } from 'react'
import type { Feature, FeatureCollection, MultiPolygon, Polygon } from 'geojson'
import { divIcon, geoJSON, type LatLngTuple } from 'leaflet'
import { GeoJSON, Marker, useMapEvents } from 'react-leaflet'
import cantonBoundaries from '@/integrations/official/manabiCantonBoundaries.json'
import type { ManabiCantonName } from '@/integrations/official/manabiCantons'
import { searchText } from '@/integrations/ecuador'
import type { MapCity } from '@/integrations/cityMap'

type Properties = { name: ManabiCantonName; code: string; position: LatLngTuple }
const shapes = cantonBoundaries as FeatureCollection<Polygon | MultiPolygon, Properties>
const featured: readonly ManabiCantonName[] = ['Manta', 'Portoviejo', 'Chone', 'Pedernales', 'Jipijapa']
const areas = new Map<ManabiCantonName, MapCity>()

export function manabiCantonArea(name: ManabiCantonName): MapCity {
  const cached = areas.get(name)
  if (cached) return cached
  const shape = shapes.features.find(feature => feature.properties.name === name)!
  const bounds = geoJSON(shape).getBounds()
  const area: MapCity = { name, key: `manabi/${searchText(name)}`, province: 'Manabí',
    bounds: [[bounds.getSouth(), bounds.getWest()], [bounds.getNorth(), bounds.getEast()]] }
  areas.set(name, area)
  return area
}

export function ManabiCantonsLayer({ selected, counts, onSelect, showLabels = true }: {
  selected?: ManabiCantonName
  counts: Partial<Record<ManabiCantonName, number>>
  onSelect: (name: ManabiCantonName) => void
  showLabels?: boolean
}) {
  const map = useMapEvents({ zoomend: () => setZoom(map.getZoom()) })
  const [zoom, setZoom] = useState(() => map.getZoom())
  const detail = Boolean(selected) || zoom > 9
  return <>
    <GeoJSON data={shapes} style={feature => ({
      color: feature?.properties.name === selected ? '#78350f' : '#8a5a39',
      weight: feature?.properties.name === selected ? 2.5 : detail ? 1 : 1.4,
      fillColor: '#fbbf24',
      fillOpacity: detail ? 0 : .07,
      className: 'manabi-canton-boundary',
    })} onEachFeature={(feature: Feature<Polygon | MultiPolygon, Properties>, layer) => {
      const name = feature.properties.name
      layer.bindTooltip(name)
      layer.on('click', () => onSelect(name))
    }} />
    {showLabels && !detail && shapes.features.filter(({ properties }) => featured.includes(properties.name) || properties.name === selected)
      .map(({ properties: { name, position } }) => {
        const count = counts[name] ?? 0
        const label = `${name} · ${count} avisos`
        return <Marker key={name} position={position} title={label} alt={label} zIndexOffset={160}
          icon={divIcon({ className: 'manabi-canton-label', html: `<span>${name} <strong>${count}</strong></span>`, iconSize: undefined })}
          eventHandlers={{ click: () => onSelect(name) }} />
      })}
  </>
}
