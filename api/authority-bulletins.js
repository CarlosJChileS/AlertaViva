import { DOMParser } from 'linkedom'
import { readOfficialHtml } from '../src/integrations/official/riskArchive.mjs'
import { bulletinGeography } from '../src/integrations/official/authorityBulletinGeography.mjs'
import { readFeed } from './sngr-feed.js'

const feeds = [
  ['MSP', 'https://www.salud.gob.ec/feed/'],
  ['Gestión de Riesgos', 'https://www.gestionderiesgos.gob.ec/category/noticias/feed/'],
  ['ECU 911', 'https://www.ecu911.gob.ec/feed/'],
  ['MIT', 'https://www.mit.gob.ec/feed/'],
  ['Desarrollo Humano', 'https://www.desarrollohumano.gob.ec/feed/'],
  ['ARCSA', 'https://www.controlsanitario.gob.ec/category/notialertas/feed/'],
  ['CNEL EP', 'https://www.cnelep.gob.ec/feed/'],
  ['Prefectura de Manabí', 'https://www.manabi.gob.ec/index.php/feed/'],
  ['Municipio de Manta', 'https://manta.gob.ec/feed/'],
  ['Municipio de Guayaquil', 'https://guayaquil.gob.ec/feed/'],
  ['Quito Informa', 'https://www.quitoinforma.gob.ec/feed/'],
]
const pressFeeds = [
  ['El Diario', 'https://www.eldiario.ec/rss/global.xml'],
  ['Manabí Noticias', 'https://manabinoticias.com/feed/'],
  ['El Universo', 'https://www.eluniverso.com/arc/outboundfeeds/rss/?outputType=xml'],
  ['El Mercurio', 'https://elmercurio.com.ec/feed/'],
  ['El Norte', 'https://elnorte.ec/feed/'],
]
const oceanIndex = 'https://www.inocar.mil.ec/web/index.php/boletines/oleaje-y-aguaje'
const relevant = /alerta|advertencia|precaucion|emergencia|inundacion|lluvia|dengue|elnino|el nino|deslizamiento|cierre|oleaje|aguaje|brote|epidemiolog|brigada|recuperacion vial|atencion medica|riesgo sanitario|suspension del servicio|corte electrico|retiro de/i
const impactTopics = [
  ['road', /estado vial|paso (?:parcial|restringido|controlado)|vias? (?:cerradas?|habilitadas?|afectadas?|anegadas?|reabiertas?)|cierres? (?:viales?|de (?:vias?|carreteras?))|socavon|perdida de calzada|reapertura vial/],
  ['landslide', /deslave|deslizamiento|derrumbe/],
  ['overflow', /desbordamiento|desborde|rio crecido/],
  ['flood', /inundaci[oó]n|inundaciones|inundad/],
  ['rain', /lluvias|lluvia intensa|tormentas electricas/],
]
const normalize = value => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

function clean(text) {
  return text?.replace(/\s+/g, ' ').trim() ?? ''
}

function bulletin(source, index, title, address, published, description = '') {
  const url = URL.parse(address, index)
  const host = value => value.replace(/^www\./, '')
  if (!title || !url || url.username || url.password || url.protocol !== 'https:' || host(url.hostname) !== host(new URL(index).hostname)) return []
  const time = Date.parse(published)
  return [{ source, title: title.slice(0, 240), url: url.href,
    publishedAt: Number.isFinite(time) ? new Date(time).toISOString() : null,
    ...bulletinGeography(source, title, description) }]
}

async function ministryBulletins(source, url, press = false) {
  const xml = await readFeed(url)
  const document = new DOMParser().parseFromString(xml, 'text/xml')
  return [...document.querySelectorAll('item')].flatMap(item => {
    const title = clean(item.querySelector('title')?.textContent)
    const labels = [...item.querySelectorAll('category')].map(category => clean(category.textContent))
    const headline = normalize(title)
    const category = impactTopics.find(([, pattern]) => pattern.test(headline))?.[0]
    if (press ? !category : source !== 'ARCSA' && !category && !relevant.test(normalize([title, ...labels].join(' ')))) return []
    if (/corrupcion|no autorizadas|jornada electoral/.test(headline)) return []
    const address = clean(item.querySelector('link')?.textContent)
    if (source === 'El Universo' && !/^\/(?:comunidad|noticias)\/ecuador\//.test(URL.parse(address)?.pathname ?? '')) return []
    const content = item.getElementsByTagName('content:encoded')[0]?.textContent ??
      item.querySelector('description')?.textContent ?? ''
    const description = clean(new DOMParser().parseFromString(
      `<html><body>${content.slice(0, 16000)}</body></html>`, 'text/html',
    ).body.textContent).slice(0, 8000)
    const geographyText = press ? '' : description
    return bulletin(source, url, title, address, clean(item.querySelector('pubDate')?.textContent), geographyText)
      .map(item => ({ ...item, category, press }))
  }).slice(0, 5)
}

async function coastalBulletins() {
  const document = await readOfficialHtml(oceanIndex)
  return [...document.querySelectorAll('a[href]')].flatMap(link => {
    const address = link.getAttribute('href')
    const url = URL.parse(address, oceanIndex)
    if (!url || !/^\/web\/index.php\/boletines\/oleaje-y-aguaje\/\d+-/.test(url.pathname)) return []
    return bulletin('INOCAR', oceanIndex, clean(link.textContent), address, '')
  }).slice(0, 5)
}

export async function GET() {
  const streams = [...feeds.map(([name, url]) => ({ name, fetch: ministryBulletins(name, url) })),
    ...pressFeeds.map(([name, url]) => ({ name, fetch: ministryBulletins(name, url, true) })),
    { name: 'INOCAR', fetch: coastalBulletins() }]
  const results = await Promise.allSettled(streams.map(stream => stream.fetch))
  const unavailable = results.flatMap((result, index) => result.status === 'rejected' ? [streams[index].name] : [])
  if (unavailable.length === streams.length) return Response.json({ error: 'Fuentes no disponibles.' }, { status: 502 })
  const unique = new Map(results.flatMap(result => result.status === 'fulfilled' ? result.value : []).map(item => [item.url, item]))
  const sorted = [...unique.values()].sort((a, b) => (Date.parse(b.publishedAt) || 0) - (Date.parse(a.publishedAt) || 0))
  return Response.json({ checkedAt: Date.now(), unavailable,
    items: sorted.filter(item => !item.press), pressItems: sorted.filter(item => item.press) },
  { headers: { 'Cache-Control': 'public, max-age=0, s-maxage=900' } })
}
