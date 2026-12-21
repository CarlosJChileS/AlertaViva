const endpoint = 'https://cruqpkbbzfgkstmbizdi.supabase.co/rest/v1/reports'
const supplies = new Map([
  ['Comida', 'Comida'], ['Agua', 'Agua'], ['Colchones', 'Colchones'],
  ['Ropa', 'Ropa'], ['Limpieza', 'Limpieza'], ['Medicinas', 'Medicinas'],
])
const cellDegrees = 0.002
const recentHours = 48

function supplyNames(values) {
  return Array.isArray(values) ? [...new Set(values.flatMap(value => supplies.get(value) ?? []))] : []
}

function approximateSectors(rows, from, now) {
  const sectors = new Map()
  for (const row of rows) {
    if (!row || !Number.isFinite(row.lat) || !Number.isFinite(row.lng) ||
      row.lat < -1.25 || row.lat > -0.83 || row.lng < -80.95 || row.lng > -80.62) continue
    const time = Date.parse(row.created_at)
    if (!Number.isFinite(time) || time < from || time > now) continue
    const needs = supplyNames(row.need)
    const received = supplyNames(row.got)
    if (!needs.length && !received.length) continue

    const latitude = Math.round(row.lat / cellDegrees) * cellDegrees
    const longitude = Math.round(row.lng / cellDegrees) * cellDegrees
    const id = `${latitude.toFixed(3)},${longitude.toFixed(3)}`
    const earlier = sectors.get(id)
    if (!earlier || time > Date.parse(earlier.reportedAt)) {
      sectors.set(id, { id, latitude: Number(latitude.toFixed(3)), longitude: Number(longitude.toFixed(3)),
        reportedAt: new Date(time).toISOString(), needs, received })
    }
  }
  return [...sectors.values()]
}

export async function GET() {
  const key = process.env.AYUDA_MANTA_PUBLISHABLE_KEY
  if (!key?.startsWith('sb_publishable_')) return Response.json({ error: 'Fuente no disponible.' }, { status: 503 })
  const checkedAt = Date.now()
  const from = checkedAt - recentHours * 60 * 60 * 1000
  const url = new URL(endpoint)
  url.search = new URLSearchParams({
    select: 'created_at,lat,lng,need,got',
    created_at: `gte.${new Date(from).toISOString()}`,
    order: 'created_at.desc',
    limit: '500',
  }).toString()

  try {
    const response = await fetch(url, { headers: { apikey: key }, redirect: 'error', signal: AbortSignal.timeout(6500) })
    if (!response.ok) throw new Error('Fuente no disponible.')
    const rows = await response.json()
    if (!Array.isArray(rows)) throw new Error('Formato inesperado.')
    return Response.json({ checkedAt, sectors: approximateSectors(rows, from, checkedAt), limited: rows.length >= 500 }, {
      headers: { 'Cache-Control': 'public, max-age=0, s-maxage=900' },
    })
  } catch {
    return Response.json({ error: 'Ayuda Manta no respondió.' }, { status: 502 })
  }
}
