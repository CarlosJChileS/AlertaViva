import savedObservations from '../src/integrations/official/inamhi-cz4-snapshot.json' with { type: 'json' }

const dashboard = 'https://sgrportal.gestionderiesgos.gob.ec/server/rest/services/Hosted/LLUVIAS_CZ4_DASHBOARD/FeatureServer/0/query'
const daily = 'https://inamhi.gob.ec/api_rest/station_data_daily/data'
const dayMs = 86_400_000
const stations = [
  { id: 62564, code: 'M0162', canton: 'Chone', province: 'Manabí', latitude: -0.6308, longitude: -80.03651 },
  { id: 63603, code: 'M1217', canton: 'Sucre', province: 'Manabí', latitude: -0.659378, longitude: -80.397467 },
  { id: 63617, code: 'M1233', canton: 'Jipijapa', province: 'Manabí', latitude: -1.28688, longitude: -80.729 },
  { id: 57, code: 'M0026', canton: 'Santo Domingo', province: 'Santo Domingo de los Tsáchilas', latitude: -0.4928, longitude: -79.3489 },
]
const names = new Map([
  ['manabi', 'Manabí'],
  ['santo_domingo_tsachilas', 'Santo Domingo de los Tsáchilas'],
])
const day = (time) => new Date(time).toISOString().slice(0, 10)

async function readReports(now) {
  const cutoff = new Date(now - 7 * dayMs).toISOString().slice(0, 19).replace('T', ' ')
  const params = new URLSearchParams({
    f: 'json',
    where: `fecha_reporte >= TIMESTAMP '${cutoff}'`,
    outFields: 'fecha_reporte,provincia,presencia_lluvia',
    returnGeometry: 'true',
    outSR: '4326',
    orderByFields: 'fecha_reporte DESC',
    resultRecordCount: '150',
  })
  const response = await fetch(`${dashboard}?${params}`, {
    redirect: 'error',
    signal: AbortSignal.timeout(4000),
  })
  const body = response.ok ? await response.json() : null
  if (!Array.isArray(body?.features)) throw new Error('CZ4 unavailable')
  const cells = new Map()
  for (const row of body.features) {
    if (row.attributes?.presencia_lluvia !== 'si') continue
    const province = names.get(row.attributes?.provincia)
    const observedAt = row.attributes?.fecha_reporte
    const { x, y } = row.geometry ?? {}
    if (!province || !Number.isFinite(observedAt) || observedAt < now - 7 * dayMs || observedAt > now ||
      !Number.isFinite(x) || !Number.isFinite(y) || x < -81.3 || x > -78.4 || y < -2.1 || y > 0.8) continue
    // Show clusters at roughly kilometer resolution, without reporter or household data.
    const longitude = Number(x.toFixed(2))
    const latitude = Number(y.toFixed(2))
    const code = `${latitude},${longitude}`
    const current = cells.get(code)
    if (current) {
      current.count += 1
      current.date = day(Math.max(Date.parse(current.date), observedAt))
    } else {
      cells.set(code, { code, province, latitude, longitude, date: day(observedAt), count: 1 })
    }
  }
  return { kind: 'cz4', points: [...cells.values()], partial: body.exceededTransferLimit === true || body.features.length >= 150 }
}

async function readStation({ id, ...station }, start, end) {
  const response = await fetch(daily, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ id_estacion: id, table_names: ['017140801d'], start_date: start, end_date: end }),
    redirect: 'error',
    signal: AbortSignal.timeout(9500),
  })
  if (!response.ok) return null
  const result = await response.json()
  if (!Array.isArray(result?.[0]?.data)) return null
  const readings = new Map()
  for (const measurement of result[0].data) {
    const date = typeof measurement.fecha_toma_dato === 'string' ? measurement.fecha_toma_dato.slice(0, 10) : ''
    if (date < start || date > end || !Number.isFinite(measurement.valor) || measurement.valor < 0) continue
    readings.set(date, { date, millimeters: measurement.valor })
  }
  const history = [...readings.values()].sort((left, right) => right.date.localeCompare(left.date))
  return history.length ? { ...station, ...history[0], history } : null
}

async function readStations(now) {
  const start = day(now - 7 * dayMs)
  const end = day(now)
  const results = await Promise.allSettled(stations.map(station => readStation(station, start, end)))
  const points = results.flatMap(result => result.status === 'fulfilled' && result.value ? [result.value] : [])
  if (!points.length) throw new Error('INAMHI unavailable')
  return { kind: 'stations', points, partial: points.length < stations.length }
}

export async function GET() {
  const now = Date.now()
  try {
    const result = await readReports(now).catch(() => readStations(now))
    return Response.json({ ...result, checkedAt: now }, {
      headers: { 'cache-control': 'public, max-age=0, s-maxage=600' },
    })
  } catch {
    // Keep displaying the dated station measurements when both providers fail.
    return Response.json(savedObservations, {
      headers: { 'cache-control': 'public, max-age=0, s-maxage=60' },
    })
  }
}
