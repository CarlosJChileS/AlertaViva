import { latestRainReport, readOfficialHtml } from '../src/integrations/official/riskArchive.mjs'
import { readSituationReport } from '../src/integrations/official/shelterReport.mjs'

const mit = 'https://www.mit.gob.ec'

async function latestRoadReport() {
  const document = await readOfficialHtml(`${mit}/`)
  for (const link of document.querySelectorAll('a[href]')) {
    const url = URL.parse(link.getAttribute('href'), mit)
    if (url?.origin !== mit || url.username || url.password) continue
    const match = url.pathname.match(/^\/wp-content\/uploads\/(?:downloads\/)?(\d{4})\/(\d{2})\/RVE_[A-Z]+(\d{2})[A-Z]+\.pdf$/i)
    if (!match || !/estado vial/i.test(link.textContent)) continue
    const [, year, month, day] = match
    return { title: `Red Vial Estatal · ${day}/${month}/${year}`, url: mit + url.pathname }
  }
  return null
}

export async function GET() {
  const [roads, shelters] = await Promise.allSettled([latestRoadReport(), latestShelters()])
  const result = {
    roads: roads.status === 'fulfilled' ? roads.value : null,
    shelters: shelters.status === 'fulfilled' ? shelters.value : null,
    checkedAt: Date.now(),
  }
  if (!result.roads && !result.shelters) return Response.json({ error: 'Fuentes oficiales no disponibles' }, { status: 502 })
  return Response.json(result, {
    headers: { 'Cache-Control': `public, max-age=0, s-maxage=${result.roads && result.shelters?.roster && result.shelters.impacts ? 3600 : 300}` },
  })
}

async function latestShelters() {
  const report = await latestRainReport()
  if (!report) return null
  const data = await readSituationReport(report).catch(() => null)
  return { ...report, roster: data?.roster ?? null, impacts: data?.impacts ?? null }
}
