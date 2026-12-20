import { useState } from 'react'
import type { Feature, FeatureCollection, MultiPolygon, Polygon } from 'geojson'
import { geoJSON, type LatLngBounds, type PathOptions } from 'leaflet'
import { GeoJSON, useMapEvents } from 'react-leaflet'
import type { Province } from '@/integrations/ecuador'
import boundaries from '@/integrations/official/provinceBoundaries.json'
import { formatPopulation } from '@/integrations/official/population'
import { provinceBoundarySource, type ProvinceImpactSnapshot } from '@/integrations/official/provinceImpacts'

type Properties = { name: Province['name'] }
const data = boundaries as FeatureCollection<Polygon | MultiPolygon, Properties>
const limits = [
  { max: 0, label: '0', color: '#f4f0f6' },
  { max: 160, label: '1–160', color: '#eee2f8' },
  { max: 1600, label: '161–1.600', color: '#d4b7eb' },
  { max: 8000, label: '1.601–8.000', color: '#ad84d4' },
  { max: 80000, label: '8.001–80.000', color: '#7852a5' },
  { max: Infinity, label: 'Más de 80.000', color: '#442266' },
]
const provinceBounds = new Map<Province['name'], LatLngBounds>()
const manabiBoundary = data.features.find(item => item.properties.name === 'Manabí')!

export function ManabiOutline({ filled }: { filled: boolean }) {
  const map = useMapEvents({ zoomend: () => setZoom(map.getZoom()) })
  const [zoom, setZoom] = useState(() => map.getZoom())
  return <GeoJSON data={manabiBoundary} style={{
    color: '#8a5a39', weight: zoom > 9 ? 1 : 2,
    fillColor: '#fbbf24', fillOpacity: filled && zoom <= 9 ? .09 : 0,
    className: 'home-manabi-outline',
  }} interactive={false} />
}

export function getProvinceBounds(name: Province['name']) {
  const cached = provinceBounds.get(name)
  if (cached) return cached
  const feature = data.features.find(item => item.properties.name === name)
  if (!feature) return undefined
  const bounds = geoJSON(feature).getBounds()
  provinceBounds.set(name, bounds)
  return bounds
}

export function ProvinceImpactLayer({ snapshot, onSelect, showImpact }: {
  snapshot: ProvinceImpactSnapshot
  onSelect: (province: Province['name']) => void
  showImpact: boolean
}) {
  function style(name?: Province['name']): PathOptions {
    const people = name ? snapshot.rows[name]?.people : undefined
    return {
      className: 'province-impact-boundary',
      color: name === 'Manabí' ? '#9a3412' : '#463560',
      weight: name === 'Manabí' ? 3 : 1.25,
      fillColor: people === undefined ? '#e2e8f0' : limits.find(range => people <= range.max)?.color,
      fillOpacity: showImpact ? .46 : .04,
    }
  }
  return <GeoJSON key={`${snapshot.source}-${showImpact}`} data={data} style={feature => style(feature?.properties.name)}
    onEachFeature={(feature: Feature<Polygon | MultiPolygon, Properties>, layer) => {
      const name = feature.properties.name
      const people = snapshot.rows[name]?.people
      const label = document.createElement('span')
      label.textContent = people === undefined ? name : `${name} · ${formatPopulation(people)} personas`
      layer.bindTooltip(label, { permanent: name === 'Manabí' && showImpact, direction: 'center', className: 'province-overview-label' })
      layer.on('click', () => onSelect(name))
    }} />
}

export function ProvinceOutline({ name }: { name: Province['name'] }) {
  const feature = data.features.find(item => item.properties.name === name)
  if (!feature) return null
  return <GeoJSON key={name} data={feature} interactive={false}
    style={{ className: 'selected-province-outline', color: '#475569', weight: 1.5, fillOpacity: 0 }} />
}

export function ProvinceImpactSummary({ snapshot, onSelect, showImpact }: {
  snapshot: ProvinceImpactSnapshot
  onSelect: (province: Province['name']) => void
  showImpact: boolean
}) {
  const affected = (Object.entries(snapshot.rows) as [Province['name'], { people: number; events: number }][])
    .sort(([, left], [, right]) => right.people - left.people)
  const featured = affected.filter(([name]) => name !== 'Manabí').slice(0, 3)
  if (snapshot.rows.Manabí) featured.unshift(['Manabí', snapshot.rows.Manabí])
  return <section className="map-focus province-overview" aria-labelledby="province-overview-title">
    <div className="map-focus__title">
      <h2 id="province-overview-title">Impacto de las lluvias por provincia</h2>
      <a href={snapshot.source} target="_blank" rel="noreferrer">Corte oficial · {snapshot.cut}</a>
    </div>
    <p className="field__hint">Toca una provincia para ver sus avisos, vías y refugios. El resumen muestra las personas impactadas según el corte oficial.</p>
    <div className="province-overview__areas">
      {featured.map(([name, { people }]) => <button type="button" className="button button--secondary"
        data-priority={name === 'Manabí' || undefined} onClick={() => onSelect(name)} key={name}>
        <span>{name}{name === 'Manabí' && <small>Prioridad de seguimiento</small>}</span>
        <strong>{formatPopulation(people)}</strong>
      </button>)}
    </div>
    {showImpact && <ul className="province-overview__scale" aria-label="Escala de personas impactadas">
      {limits.map(({ label, color }) => <li key={label}><span aria-hidden="true" style={{ background: color }} />{label}</li>)}
    </ul>}
    <p className="field__hint"><a href={provinceBoundarySource} target="_blank" rel="noreferrer">Límites de referencia · EEQ, DPA 2019</a></p>
  </section>
}
