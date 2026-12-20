import { extractText, getDocumentProxy } from 'unpdf'
const provinces = [
  'Azuay', 'Bolívar', 'Cañar', 'Carchi', 'Chimborazo', 'Cotopaxi', 'El Oro', 'Esmeraldas',
  'Galápagos', 'Guayas', 'Imbabura', 'Loja', 'Los Ríos', 'Manabí', 'Morona Santiago', 'Napo',
  'Orellana', 'Pastaza', 'Pichincha', 'Santa Elena', 'Santo Domingo de los Tsáchilas',
  'Sucumbíos', 'Tungurahua', 'Zamora Chinchipe',
]
const provincesByLength = [...provinces.map(name => [name, name]), ['Sto Domingo', 'Santo Domingo de los Tsáchilas']]
  .sort(([left], [right]) => right.length - left.length)
const maxBytes = 8 * 1024 * 1024
const searchText = text => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

async function loadPdf(url) {
  const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(8500) })
  if (!response.ok || !response.body) throw new Error('PDF de alojamientos no disponible')
  const reader = response.body.getReader()
  const chunks = []
  let length = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) return new Uint8Array(Buffer.concat(chunks))
    length += value.byteLength
    if (length > maxBytes) {
      await reader.cancel()
      throw new Error('PDF de alojamientos demasiado grande')
    }
    chunks.push(value)
  }
}

export async function readSituationReport(report) {
  const pdf = await getDocumentProxy(await loadPdf(report.url), { isEvalSupported: false })
  const { text: pages } = await extractText(pdf, { mergePages: false })
  const document = pages.join('\n')
  const cut = document.match(/Fuente: Unidades de Monitoreo SNGR[^\n]*?(\d{2}\/\d{2}\/\d{4})\s*-\s*(\d{2}:\d{2})/i)
  if (!cut) throw new Error('El informe no indica un corte reconocible')
  const cutLabel = `${cut[1]} a las ${cut[2]}`
  return {
    roster: readShelterRoster(pages, document, report.url, cutLabel),
    impacts: readProvinceImpacts(pages, report.url, cutLabel),
  }
}

function readShelterRoster(pages, document, url, cut) {
  const expectedOpen = Number(document.match(/se han activado\s+(\d+)\s+alojamientos temporales/i)?.[1])
  const expectedClosed = Number(document.match(/se han cerrado\s+(\d+)\s+alojamientos temporales/i)?.[1])
  const active = []
  const closed = []
  for (const [page, text] of pages.entries()) {
    for (const [header, rows, tail] of [
      [/No\.\s+Provincia\s+Cantón\s+Parroquia\s+Tipo\s+Nombre\s+Apertura\s+Familias\s+Personas/i, active, /\d+\s+\d+/],
      [/No\.\s+Provincia\s+Cantón\s+Parroquia\s+Tipo\s+Nombre\s+Apertura\s+Cierre/i, closed, /\d{4}-\d{2}-\d{2}/],
    ]) {
      const table = text.split(header)[1]?.split(/\n(?:Fuente:|5\.[123]\.|-\s+\d)/i)[0]
      if (!table) continue
      const pattern = new RegExp(`(?:^|\\n)(\\d+)\\s+([\\s\\S]+?)\\s+(?:Albergue|Refugio)\\s+temporal\\s+([\\s\\S]+?)\\s+(\\d{4}-\\d{2}-\\d{2})\\s+(${tail.source})(?=\\s|$)`, 'gi')
      for (const [, number, rawPlace, rawName, openedOn, end] of table.matchAll(pattern)) {
        const place = rawPlace.replace(/\s+/g, ' ').trim()
        const name = rawName.replace(/\s+/g, ' ').trim()
        const key = searchText(place)
        const prov = provincesByLength.find(([prefix]) => key.startsWith(searchText(prefix) + ' '))
        if (!prov || Number(number) !== rows.length + 1 || !name || name.length > 180) return null
        rows.push({
          province: prov[1], place: place.slice(prov[0].length).trim(), name, openedOn,
          ...(rows === closed ? { closedOn: end } : { people: Number(end.split(/\s+/)[1]) }),
          source: `${url}#page=${page + 1}`,
        })
      }
    }
  }
  if (!active.length || active.length !== expectedOpen || closed.length !== expectedClosed) return null
  return { cut, active, closed }
}

function readProvinceImpacts(pages, url, cut) {
  const page = pages.findIndex(text => /Detalle de afectaciones por provincias/i.test(text))
  if (page < 0) return null
  const text = pages[page].split(/Detalle de afectaciones por provincias/i)[1]
  const readCount = value => value === '-' ? 0 : Number(value.replaceAll('.', ''))
  const rows = {}
  for (const [, rawProvince, events, , , people] of text.matchAll(/^\d{1,2}\s+([\p{L}\s]+?)\s+(\d[\d.]*)\s+([\d.]+|-)\s+([\d.]+|-)\s+([\d.]+|-)(?=\s)/gmu)) {
    const label = searchText(rawProvince.replace(/\s+/g, ' ').trim())
    const province = provincesByLength.find(([name]) => searchText(name) === label)?.[1]
    if (province) rows[province] = { events: readCount(events), people: readCount(people) }
  }
  const total = text.match(/^\d{1,2}\s+Total general\s+([\d.]+)\s+([\d.]+|-)\s+([\d.]+|-)\s+([\d.]+)/im)
  const values = Object.values(rows)
  if (!total || values.length !== provinces.length ||
    values.reduce((sum, row) => sum + row.events, 0) !== readCount(total[1]) ||
    values.reduce((sum, row) => sum + row.people, 0) !== readCount(total[4])) return null
  return { cut, source: `${url}#page=${page + 1}`, rows }
}
