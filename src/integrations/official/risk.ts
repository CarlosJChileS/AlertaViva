import type { FeatureCollection, MultiPolygon, Polygon } from 'geojson'

const arcgis = 'https://sgrportal.gestionderiesgos.gob.ec/server/rest/services'
export const floodZonesUrl = `${arcgis}/SUSCEPT_INUNDACIONES_Z/MapServer/0`
export const rainfallUrl = `${arcgis}/Hosted/LLUVIAS_CZ4_DASHBOARD/FeatureServer/0`

export type FloodZones = FeatureCollection<Polygon | MultiPolygon, { OBJECTID: number; descr?: string }>

async function query<T>(layer: string, parameters: Record<string, string>, signal: AbortSignal): Promise<T> {
  const url = `${layer}/query?${new URLSearchParams(parameters)}`
  const response = await fetch(url, { signal: AbortSignal.any([signal, AbortSignal.timeout(8500)]) })
  if (!response.ok) throw new Error('Gestión de Riesgos no está disponible.')
  const data = await response.json()
  if (!data || data.error) throw new Error('Gestión de Riesgos no pudo procesar la consulta.')
  return data as T
}

export async function fetchFloodZones(bounds: [number, number, number, number], signal: AbortSignal) {
  const [west, south, east, north] = bounds
  const geometry = [Math.max(-93, west), Math.max(-6, south), Math.min(-74, east), Math.min(3, north)]
  if (geometry[0] >= geometry[2] || geometry[1] >= geometry[3]) {
    return { features: [], type: 'FeatureCollection' } satisfies FloodZones
  }
  const shapes = await query<FloodZones>(floodZonesUrl, {
    f: 'geojson',
    where: '1=1',
    geometry: geometry.map(value => value.toFixed(4)).join(','),
    geometryType: 'esriGeometryEnvelope',
    spatialRel: 'esriSpatialRelIntersects',
    inSR: '4326',
    outSR: '4326',
    returnGeometry: 'true',
    outFields: 'OBJECTID,descr',
    maxAllowableOffset: '0.001',
    geometryPrecision: '4',
    resultRecordCount: '80',
  }, signal)
  if (shapes.type !== 'FeatureCollection' || !Array.isArray(shapes.features)) {
    throw new Error('La capa oficial no devolvió GeoJSON.')
  }
  return shapes
}

export async function countRecentRainfallReports(signal: AbortSignal) {
  const cutoff = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 19).replace('T', ' ')
  const { count } = await query<{ count: number }>(rainfallUrl, {
    f: 'json',
    where: `fecha_reporte >= TIMESTAMP '${cutoff}'`,
    returnCountOnly: 'true',
    returnGeometry: 'false',
  }, signal)
  if (!Number.isInteger(count) || count < 0) throw new Error('El monitoreo no devolvió un recuento válido.')
  return count
}
