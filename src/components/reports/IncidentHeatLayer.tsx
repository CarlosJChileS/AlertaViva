import { useEffect, useMemo } from 'react'
import { DomUtil, type LatLngTuple } from 'leaflet'
import { useMap } from 'react-leaflet'
import type { ManabiNewsItem } from '@/integrations/news/manabi'
import type { Report } from '@/lib/alertaviva'

const paneName = 'incident-heat'
const radius = 42
const catalogCategories = new Set(['rain', 'flood', 'overflow', 'landslide', 'river', 'bridge', 'road'])
const citizenCategories = new Set(['flood', 'flooded_street', 'river_overflow', 'blocked_road', 'affected_home', 'landslide'])

function incidentPoints(items: readonly ManabiNewsItem[], reports?: readonly Report[]): LatLngTuple[] {
  const incidentEntries = items.filter(({ category, origin }) => catalogCategories.has(category) && origin !== 'request')
  const citizenEntries = reports?.filter(({ category, status }) => citizenCategories.has(category) && status !== 'rejected') ?? []
  return [...incidentEntries, ...citizenEntries]
    .filter(({ latitude, longitude }) => Number.isFinite(latitude) && Number.isFinite(longitude) &&
      Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180)
    .map(({ latitude, longitude }) => [latitude, longitude])
}

function makeBrush() {
  const brush = document.createElement('canvas')
  brush.width = brush.height = radius * 2
  const context = brush.getContext('2d')
  if (!context) return null
  const gradient = context.createRadialGradient(radius, radius, 0, radius, radius, radius)
  gradient.addColorStop(0, 'rgba(0, 0, 0, 0.65)')
  gradient.addColorStop(0.5, 'rgba(0, 0, 0, 0.34)')
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0)')
  context.fillStyle = gradient
  context.fillRect(0, 0, brush.width, brush.height)
  return brush
}

export function IncidentHeatLayer({ items, reports }: {
  items: readonly ManabiNewsItem[]
  reports?: readonly Report[]
}) {
  const map = useMap()
  const points = useMemo(() => incidentPoints(items, reports), [items, reports])

  useEffect(() => {
    if (!points.length) return
    const pane = map.getPane(paneName) ?? map.createPane(paneName)
    const canvas = DomUtil.create('canvas', 'incident-heat-canvas leaflet-zoom-hide', pane)
    const context = canvas.getContext('2d', { willReadFrequently: true })
    const brush = makeBrush()
    if (!context || !brush) {
      canvas.remove()
      return
    }
    pane.style.zIndex = '250'
    pane.style.pointerEvents = 'none'
    canvas.style.position = 'absolute'
    canvas.setAttribute('aria-hidden', 'true')
    let frame = 0

    const scheduleDraw = () => {
      if (frame) return
      frame = window.requestAnimationFrame(() => {
        frame = 0
        const { x: width, y: height } = map.getSize()
        if (!width || !height) return
        DomUtil.setPosition(canvas, map.containerPointToLayerPoint([0, 0]))
        if (canvas.width !== width || canvas.height !== height) {
          canvas.width = width
          canvas.height = height
        }
        context.clearRect(0, 0, width, height)
        let hasVisiblePoint = false
        for (const position of points) {
          const point = map.latLngToContainerPoint(position)
          if (point.x < -radius || point.x > width + radius || point.y < -radius || point.y > height + radius) continue
          context.drawImage(brush, point.x - radius, point.y - radius)
          hasVisiblePoint = true
        }
        if (!hasVisiblePoint) return

        const image = context.getImageData(0, 0, width, height)
        for (let index = 0; index < image.data.length; index += 4) {
          const alpha = image.data[index + 3]
          if (!alpha) continue
          const density = alpha / 255
          image.data[index] = 109 + 108 * density
          image.data[index + 1] = 75 - 46 * density
          image.data[index + 2] = 206 - 92 * density
          image.data[index + 3] = alpha * 0.76
        }
        context.putImageData(image, 0, 0)
      })
    }

    map.on('moveend zoomend resize', scheduleDraw)
    scheduleDraw()
    return () => {
      map.off('moveend zoomend resize', scheduleDraw)
      window.cancelAnimationFrame(frame)
      canvas.remove()
    }
  }, [map, points])

  return null
}
