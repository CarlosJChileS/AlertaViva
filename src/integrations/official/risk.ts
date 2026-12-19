import { requestWithTimeout } from '../request'

export const floodZonesUrl = 'https://www.datosabiertos.gob.ec/dataset/mapa-susceptibilidad-a-inundaciones-escala-1-25-000'
export const magWmsUrl = 'https://agroprotege.agricultura.gob.ec/wp-json/agroprotege/v1/wms'
export const rainfallUrl = 'https://sgrportal.gestionderiesgos.gob.ec/server/rest/services/Hosted/LLUVIAS_CZ4_DASHBOARD/FeatureServer/0'
export const stationSource = 'https://inamhi.gob.ec/ddia/visor'

type Location = { code: string; province: string; latitude: number; longitude: number; date: string }
type RainfallMetadata = { checkedAt: number; partial: boolean }
export type Rainfall = RainfallMetadata & (
  | { kind: 'cz4'; points: Array<Location & { count: number }> }
  | { kind: 'stations'; saved?: boolean; points: Array<Location & { millimeters: number; canton: string; history?: Array<{ date: string; millimeters: number }> }> }
)

export async function fetchRegionalRainfall(signal: AbortSignal): Promise<Rainfall> {
  const data = await requestWithTimeout('/api/cz4-rainfall', signal, 18_000, async response => {
    if (!response.ok) throw new Error('No se pudo consultar el monitoreo de lluvias.')
    return await response.json() as Rainfall
  })
  if (!Number.isFinite(data?.checkedAt) || !['cz4', 'stations'].includes(data.kind) || !Array.isArray(data.points)) {
    throw new Error('Formato inesperado de monitoreo.')
  }
  return data
}
