import type { FeatureCollection, MultiPolygon, Polygon } from 'geojson'
import { requestWithTimeout } from '../request'

const arcgis = 'https://sgrportal.gestionderiesgos.gob.ec/server/rest/services'
const floodMapUrl = `${arcgis}/SUSCEPT_INUNDACIONES_Z/MapServer`
export const floodZonesUrl = `${floodMapUrl}/0`
export const rainfallUrl = `${arcgis}/Hosted/LLUVIAS_CZ4_DASHBOARD/FeatureServer/0`

export const floodZoneColors = { ALTA: '#ff0000', MEDIA: '#ffaa00', BAJA: '#ffff73' } as const
const susceptibleZones = "sui IN ('ALTA','MEDIA','BAJA')"
type FloodLevel = keyof typeof floodZoneColors
export type FloodZones = FeatureCollection<Polygon | MultiPolygon, { OBJECTID: number; sui: FloodLevel }>
type ArcGisFloodZones = FloodZones & {
  exceededTransferLimit?: boolean
  properties?: { exceededTransferLimit?: boolean }
}
type OfficialMapImage = { href: string; extent: { xmin: number; ymin: number; xmax: number; ymax: number } }

async function readArcGis<T>(endpoint: string, parameters: Record<string, string>, signal: AbortSignal, timeoutMs: number): Promise<T> {
  const url = `${endpoint}?${new URLSearchParams(parameters)}`
  const data = await requestWithTimeout(url, signal, timeoutMs, async response => {
    if (!response.ok) throw new Error('Gestión de Riesgos no está disponible.')
    return response.json()
  })
  if (!data || data.error) throw new Error('Gestión de Riesgos no pudo procesar la consulta.')
  return data as T
}

function ecuadorBounds(bounds: [number, number, number, number]) {
  const [west, south, east, north] = bounds
  const geometry = [Math.max(-93, west), Math.max(-6, south), Math.min(-74, east), Math.min(3, north)]
  return geometry[0] < geometry[2] && geometry[1] < geometry[3] ? geometry : null
}

export async function fetchFloodZones(bounds: [number, number, number, number], signal: AbortSignal) {
  const geometry = ecuadorBounds(bounds)
  if (!geometry) return { features: [], type: 'FeatureCollection' } satisfies FloodZones
  const shapes = await readArcGis<ArcGisFloodZones>(`${floodZonesUrl}/query`, {
    f: 'geojson',
    where: susceptibleZones,
    geometry: geometry.map(value => value.toFixed(4)).join(','),
    geometryType: 'esriGeometryEnvelope',
    spatialRel: 'esriSpatialRelIntersects',
    inSR: '4326',
    outSR: '4326',
    returnGeometry: 'true',
    outFields: 'OBJECTID,sui',
    maxAllowableOffset: '0.001',
    geometryPrecision: '4',
    resultRecordCount: '80',
  }, signal, 4500)
  if (shapes.type !== 'FeatureCollection' || !Array.isArray(shapes.features)) {
    throw new Error('La capa oficial no devolvió GeoJSON.')
  }
  if (shapes.exceededTransferLimit || shapes.properties?.exceededTransferLimit) {
    // Render the official map image when the server truncated the vector query.
    throw new Error('La capa oficial devolvió geometrías incompletas.')
  }
  return shapes
}

export async function fetchOfficialFloodImage(
  bounds: [number, number, number, number],
  size: [number, number],
  signal: AbortSignal,
): Promise<OfficialMapImage | null> {
  const box = ecuadorBounds(bounds)
  if (!box) return null
  const scale = Math.min(1, 720 / Math.max(...size))
  const image = await readArcGis<OfficialMapImage>(`${floodMapUrl}/export`, {
    f: 'json',
    layers: 'show:0',
    layerDefs: JSON.stringify({ '0': susceptibleZones }),
    bbox: box.map(value => value.toFixed(4)).join(','),
    bboxSR: '4326',
    imageSR: '3857',
    size: size.map(value => Math.max(1, Math.round(value * scale))).join(','),
    transparent: 'true',
    format: 'png32',
  }, signal, 7500)
  const href = new URL(image.href)
  if (href.origin !== new URL(floodMapUrl).origin || !href.pathname.startsWith('/server/rest/directories/arcgisoutput/')) {
    throw new Error('La capa oficial devolvió una dirección inesperada.')
  }
  const { xmin, ymin, xmax, ymax } = image.extent
  if (![xmin, ymin, xmax, ymax].every(Number.isFinite) || xmin >= xmax || ymin >= ymax) {
    throw new Error('La capa oficial devolvió una extensión inválida.')
  }
  return image
}

export async function countRecentRainfallReports(signal: AbortSignal) {
  const cutoff = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 19).replace('T', ' ')
  const { count } = await readArcGis<{ count: number }>(`${rainfallUrl}/query`, {
    f: 'json',
    where: `fecha_reporte >= TIMESTAMP '${cutoff}'`,
    returnCountOnly: 'true',
    returnGeometry: 'false',
  }, signal, 8500)
  if (!Number.isInteger(count) || count < 0) throw new Error('El monitoreo no devolvió un recuento válido.')
  return count
}
