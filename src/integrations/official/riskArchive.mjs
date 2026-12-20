import { parseHTML } from 'linkedom'

const host = 'https://www.gestionderiesgos.gob.ec'
const archivePath = 'informes-de-situacion-actual-por-eventos-adversos-ecuador'
const sources = [
  ['lluvias', 'sitrep-eventos-de-lluvias-por-alerta-roja'],
  ['monitoreo', 'reportes-de-monitoreo-de-amenazas-y-eventos-peligrosos-2025'],
  ['incendios', 'etapa-de-incendios-forestales-2026'],
  ['lluvias', 'sitrep-afectaciones-por-lluvias-2025-2026'],
  ['historico', 'sismo_esmeraldas_24052025'],
  ['historico', 'informes-de-situacion-oleajes-enero-2023'],
]
const maximumBytes = 2 * 1024 * 1024

export async function readOfficialHtml(url) {
  const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(6500) })
  if (!response.ok || !response.body) throw new Error('No se pudo consultar el portal oficial')
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let html = ''
  let bytes = 0
  for (;;) {
    const { value, done } = await reader.read()
    if (done) break
    bytes += value.length
    if (bytes > maximumBytes) {
      await reader.cancel()
      throw new Error('Archivo oficial demasiado grande')
    }
    html += decoder.decode(value, { stream: true })
  }
  return parseHTML(html + decoder.decode()).document
}

async function readSection(path) {
  const document = await readOfficialHtml(`${host}/${path}/`)
  const section = document.querySelector('section.line-right')
  if (!section) throw new Error('El índice oficial cambió de estructura')
  return section
}

export async function latestRainReport() {
  const documents = await readDocuments(...sources[0])
  const reports = documents.flatMap(([, title, , url]) => {
    const number = Number(title.match(/(?:sit\s*rep)\s+nacional\s*(?:no\.?\s*)?(\d+)/i)?.[1])
    return Number.isFinite(number) ? [{ title, url, number }] : []
  })
  return reports.sort((a, b) => b.number - a.number)[0] ?? null
}

function clean(text) {
  return text.replace(/\s+/g, ' ').trim()
}

function officialLink(anchor) {
  const value = anchor.getAttribute('href')
  if (!value) return null
  try {
    const url = new URL(value, host)
    return url.origin === host ? url : null
  } catch {
    return null
  }
}

async function readDocuments(kind, path) {
  const section = await readSection(path)
  let area = ''
  const results = []
  for (const element of section.querySelectorAll('h2,h3,h4,a[href]')) {
    const label = clean(element.textContent)
    if (element.tagName !== 'A') {
      if (label) area = label.replace(/:$/, '')
      continue
    }
    const url = officialLink(element)
    if (!url?.pathname.startsWith('/wp-content/uploads/') || !/\.pdf$/i.test(url.pathname) || !label || label === 'Acuerdo No. 012-2019') continue
    // The index label has the wrong day. The first page of the report gives the actual cut.
    const title = url.pathname.endsWith('/SitRep_No_155_Lluvias_29082026_al_19-12-2026_21-h51.pdf')
      ? 'SitRep nacional 155 · corte del 19/12/2026 a las 21:51' : label
    results.push([kind, title, area, url.origin + url.pathname])
  }
  if (!results.length) throw new Error(`Sin documentos en ${path}`)
  return results
}

async function readSeries() {
  const section = await readSection(archivePath)
  const links = new Map()
  for (const anchor of section.querySelectorAll('a[href]')) {
    const url = officialLink(anchor)
    const title = clean(anchor.textContent)
    if (!url || url.pathname === '/' || title.length < 7 || links.has(url.href)) continue
    links.set(url.href, url.pathname.endsWith('/sitrep-eventos-de-lluvias-por-alerta-roja/')
      ? 'Lluvias con incidencia del evento El Niño' : title)
  }
  if (!links.size) throw new Error('El índice histórico está vacío')
  return [...links].map(([url, title]) => [title, url])
}

export async function collectRiskArchive() {
  const [series, ...collections] = await Promise.allSettled([
    readSeries(),
    ...sources.map(([kind, path]) => readDocuments(kind, path)),
  ])
  const documents = new Map()
  for (const result of collections) {
    if (result.status !== 'fulfilled') continue
    for (const record of result.value) if (!documents.has(record[3])) documents.set(record[3], record)
  }
  if (!documents.size) throw new Error('La SNGR no devolvió documentos')
  return {
    consultedOn: new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Guayaquil' }).format(new Date()),
    series: series.status === 'fulfilled' ? series.value : [],
    documents: [...documents.values()],
    partial: series.status === 'rejected' || collections.some(result => result.status === 'rejected'),
  }
}
