import { useEffect, useState } from 'react'
import L, { type LatLngTuple, type Map as LeafletMap, type Point } from 'leaflet'
import { FeatureGroup, Marker, Polyline, Popup, useMapEvents } from 'react-leaflet'
import type { ManabiNewsCategory, ManabiNewsItem } from '@/integrations/news/manabi'

export const newsCategoryLabels: Record<ManabiNewsCategory, string> = {
  rain: 'Lluvias',
  bridge: 'Puentes',
  road: 'Vías',
  flood: 'Inundaciones',
  landslide: 'Deslizamientos',
  other: 'Otros incidentes',
}

const symbolPaths: Record<ManabiNewsCategory, string> = {
  rain: 'M5 12a3 3 0 1 1 1-5.83A4.5 4.5 0 0 1 14.5 8H15a2.5 2.5 0 1 1 0 5M7 14l-1 2m5-2-1 2m5-2-1 2',
  bridge: 'M3 14h14M5 14V6m10 8V6M5 8c3 4 7 4 10 0m-5 3v3',
  road: 'M7 3L4 17m9-14 3 14M10 4v2m0 3v2m0 3v2',
  flood: 'M3 7c2 0 2 2 4 2s2-2 4-2 2 2 4 2h2M3 12c2 0 2 2 4 2s2-2 4-2 2 2 4 2h2',
  landslide: 'M3 16l6-12 5 9m-2 3h5m-2-5 1 1m1 2 1 1',
  other: 'M10 4v7m0 4h.01',
}

const timeZone = 'America/Guayaquil'
const calendar = new Intl.DateTimeFormat('sv-SE', { timeZone, dateStyle: 'short' })
const dateLabel = new Intl.DateTimeFormat('es-EC', { timeZone, dateStyle: 'medium' })
const dayInMilliseconds = 86_400_000
const markerSpacing = 46

type ProjectedNews = { item: ManabiNewsItem; position: LatLngTuple; pixel: Point }

function groupNearbyNews(items: readonly ManabiNewsItem[], map: LeafletMap, zoom: number) {
  const groups: ProjectedNews[][] = []
  for (const item of items) {
    const position: LatLngTuple = [item.latitude, item.longitude]
    const pixel = map.project(position, zoom)
    const group = [{ item, position, pixel }]
    for (let index = groups.length - 1; index >= 0; index--) {
      if (groups[index].some((member) => member.pixel.distanceTo(pixel) < markerSpacing)) {
        group.push(...groups[index])
        groups.splice(index, 1)
      }
    }
    groups.push(group)
  }
  return groups
}

function parseDate(value: string) {
  return new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T12:00:00-05:00` : value)
}

function isArchive(item: ManabiNewsItem) {
  const date = parseDate(item.eventDate || item.publishedAt)
  if (Number.isNaN(date.valueOf())) return false
  const age = Date.parse(calendar.format(new Date())) - Date.parse(calendar.format(date))
  return age > 14 * dayInMilliseconds
}

function displayDate(value: string) {
  const date = parseDate(value)
  return Number.isNaN(date.valueOf()) ? value : dateLabel.format(date)
}

function icon(category: ManabiNewsCategory, archive: boolean) {
  return L.divIcon({
    className: `news-marker${archive ? ' news-marker--archive' : ''}`,
    html: `<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="${symbolPaths[category]}"/></svg>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -14],
  })
}

function groupIcon(count: number, archive: boolean) {
  return L.divIcon({
    className: `news-marker news-marker--group${archive ? ' news-marker--archive' : ''}`,
    html: `<span aria-hidden="true">${count}</span>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -15],
  })
}

function tracePositions(item: ManabiNewsItem) {
  return item.geometry?.coordinates.map(([longitude, latitude]): LatLngTuple => [latitude, longitude])
}

function NewsDetails({ item, onShowGeometry }: { item: ManabiNewsItem; onShowGeometry?: () => void }) {
  const needsReview = item.relevanceThrough && calendar.format(new Date()) > item.relevanceThrough
  return (
    <div className="news-details">
      <p className="news-source-tag">{isArchive(item) ? 'Prensa · Archivo' : 'Prensa'} · {newsCategoryLabels[item.category]}</p>
      <p><strong>{item.title}</strong></p>
      {onShowGeometry && <button type="button" className="button button--secondary" onClick={onShowGeometry}>Acercar al trazado</button>}
      <p>{item.summary}</p>
      <p>{item.canton} · {item.geometry ? 'Trazado de referencia' : 'Punto aproximado'}</p>
      {item.geometryNote && <p>{item.geometryNote}</p>}
      {needsReview && <p>Estado actual pendiente de revisión.</p>}
      {item.eventDate && <p>Suceso <time dateTime={item.eventDate}>{displayDate(item.eventDate)}</time></p>}
      <p>Publicación <time dateTime={item.publishedAt}>{displayDate(item.publishedAt)}</time></p>
      <ul className="news-sources">
        {item.sources.map(({ label, url }) => <li key={url}><a href={url} target="_blank" rel="noreferrer">Leer en {label}</a></li>)}
      </ul>
    </div>
  )
}

export function ManabiNewsIndex({ items }: { items: readonly ManabiNewsItem[] }) {
  return (
    <details className="news-index">
      <summary>Consultar noticias de Manabí ({items.length})</summary>
      <ul>{items.map((item) => <li key={item.id}><NewsDetails item={item} /></li>)}</ul>
    </details>
  )
}

export function ManabiNewsLayer({ items, focusRequest }: {
  items: readonly ManabiNewsItem[]
  focusRequest: number
}) {
  const map = useMapEvents({ zoomend: () => setZoom(map.getZoom()) })
  const [zoom, setZoom] = useState(() => map.getZoom())
  useEffect(() => {
    if (!focusRequest || !items.length) return
    const bounds = L.latLngBounds(items.map(({ latitude, longitude }) => [latitude, longitude]))
    for (const { geometry } of items) {
      geometry?.coordinates.forEach(([longitude, latitude]) => bounds.extend([latitude, longitude]))
    }
    map.fitBounds(bounds.pad(0.13), { padding: [24, 24], maxZoom: 12, animate: false })
  }, [focusRequest, items, map])

  function showGeometry(item: ManabiNewsItem) {
    const positions = tracePositions(item)
    if (!positions || positions.length < 2) return undefined
    return () => {
      map.closePopup()
      map.fitBounds(positions, { padding: [40, 40], maxZoom: 18, animate: false })
    }
  }

  return (
    <>
      {items.map((item) => {
        const positions = tracePositions(item)
        if (!positions || positions.length < 2) return null
        return (
          <FeatureGroup key={item.id}>
            <Polyline positions={positions} interactive={false} pathOptions={{ color: 'white', weight: 7, opacity: 0.88 }} />
            <Polyline positions={positions} pathOptions={{ className: 'news-route', color: isArchive(item) ? '#4a635e' : '#006654', dashArray: '8 5', weight: 4 }}>
              <Popup maxHeight={175} maxWidth={260}><NewsDetails item={item} /></Popup>
            </Polyline>
          </FeatureGroup>
        )
      })}
      {groupNearbyNews(items, map, zoom).map(([first, ...neighbors]) => {
        const { item, position } = first
        if (neighbors.length === 0) {
          return (
            <Marker key={item.id} position={position} icon={icon(item.category, isArchive(item))}
              title={`Prensa: ${item.title}`} alt={`Prensa: ${item.title}`} zIndexOffset={100}>
              <Popup maxHeight={175} maxWidth={260}><NewsDetails item={item} onShowGeometry={showGeometry(item)} /></Popup>
            </Marker>
          )
        }

        const group = [first, ...neighbors]
        const bounds = L.latLngBounds(group.map((member) => member.position))
        const canZoom = zoom < 18 && !bounds.getSouthWest().equals(bounds.getNorthEast())
        const title = `${group.length} noticias de prensa`
        return (
          <Marker
            key={group.map((member) => member.item.id).join(',')}
            position={position}
            icon={groupIcon(group.length, group.every((member) => isArchive(member.item)))}
            title={title}
            zIndexOffset={100}
          >
            <Popup maxHeight={175} maxWidth={260}>
              <div className="news-details news-group">
                <p className="news-source-tag">{title}</p>
                {canZoom && <button type="button" className="button button--secondary" onClick={() => {
                  map.closePopup()
                  map.fitBounds(bounds, { padding: [44, 44], maxZoom: 18, animate: false })
                }}>Acercar al grupo</button>}
                {group.map(({ item: entry }) => (
                  <details key={entry.id}>
                    <summary>{entry.title}</summary>
                    <NewsDetails item={entry} onShowGeometry={showGeometry(entry)} />
                  </details>
                ))}
              </div>
            </Popup>
          </Marker>
        )
      })}
    </>
  )
}
