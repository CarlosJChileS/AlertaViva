import { XMLParser } from 'npm:fast-xml-parser@5.12.1'

const feeds = [
  { source: 'prefectura-manabi', url: 'https://www.manabi.gob.ec/index.php/feed/', domain: 'manabi.gob.ec' },
  { source: 'sngr', url: 'https://www.gestionderiesgos.gob.ec/category/noticias/feed/', fallback: 'https://alertaviva.vercel.app/api/sngr-feed', domain: 'gestionderiesgos.gob.ec' },
  { source: 'el-diario', url: 'https://www.eldiario.ec/rss/global.xml', domain: 'eldiario.ec' },
  { source: 'manabi-noticias', url: 'https://manabinoticias.com/feed/', domain: 'manabinoticias.com' },
  { source: 'ecu911', url: 'https://www.ecu911.gob.ec/feed/', domain: 'ecu911.gob.ec' },
  { source: 'mit', url: 'https://www.mit.gob.ec/feed/', fallback: 'https://alertaviva.vercel.app/api/sngr-feed?source=mit', domain: 'mit.gob.ec' },
  { source: 'msp', url: 'https://www.salud.gob.ec/feed/', fallback: 'https://alertaviva.vercel.app/api/sngr-feed?source=msp', domain: 'salud.gob.ec' },
  { source: 'mdh', url: 'https://www.desarrollohumano.gob.ec/feed/', fallback: 'https://alertaviva.vercel.app/api/sngr-feed?source=mdh', domain: 'desarrollohumano.gob.ec' },
  { source: 'cnel', url: 'https://www.cnelep.gob.ec/feed/', domain: 'cnelep.gob.ec' },
  { source: 'inamhi', url: 'https://www.inamhi.gob.ec/feed/', domain: 'inamhi.gob.ec' },
  { source: 'gad-manta', url: 'https://manta.gob.ec/feed/', domain: 'manta.gob.ec' },
  { source: 'gad-guayaquil', url: 'https://guayaquil.gob.ec/feed/', domain: 'guayaquil.gob.ec' },
  { source: 'quito-informa', url: 'https://www.quitoinforma.gob.ec/feed/', domain: 'quitoinforma.gob.ec' },
  { source: 'el-universo', url: 'https://www.eluniverso.com/arc/outboundfeeds/rss/?outputType=xml', domain: 'eluniverso.com' },
  { source: 'el-mercurio', url: 'https://elmercurio.com.ec/feed/', domain: 'elmercurio.com.ec' },
  { source: 'el-norte', url: 'https://elnorte.ec/feed/', domain: 'elnorte.ec' },
] as const

type Feed = typeof feeds[number]
type Candidate = { source: Feed['source']; title: string; canonical_url: string; published_at: string }
type FeedItem = { title?: unknown; link?: unknown; pubDate?: unknown; description?: unknown; category?: unknown }

class FeedReadError extends Error {}

const localPlace = /\b(manabi|portoviejo|manta|chone|pedernales|santa ana|montecristi|san vicente|carrizal|coaque|cojimies|el carmen|el tillal|flavio alfaro|jaramijo|jipijapa|junin|olmedo|pajan|puerto lopez|rocafuerte|san isidro|tosagua|bahia de caraquez|jama|bolivar de manabi|canton bolivar|canton sucre|canton pichincha|24 de mayo)\b/
const nationalPlace = /\b(ecuador|azuay|cuenca|bolivar|guaranda|canar|azogues|carchi|tulcan|chimborazo|riobamba|cotopaxi|latacunga|el oro|machala|esmeraldas|galapagos|guayas|guayaquil|imbabura|ibarra|loja|los rios|babahoyo|morona santiago|macas|napo|tena|orellana|pastaza|puyo|pichincha|quito|santa elena|santo domingo|sucumbios|nueva loja|tungurahua|ambato|zamora chinchipe)\b/
const relevantImpact = /\b(lluvia\w*|aguacero\w*|precipitacion\w*|inund\w*|desbord\w*|deslave\w*|deslizamiento\w*|aluvion\w*|socav\w*|invierno|fenomeno de el nino|oleaje|aguaje|tsunamis?|sismos?|terremotos?|temblores?|vendaval\w*|tormenta\w* electric\w*|incendios? forestales?|incendio forestal|erupcion(?:es)? volcanica\w*|caida de ceniza|lahares?|sequia\w*|vias? (cerrada\w*|bloqueada\w*)|cierres? viales?|albergue\w*|acopio|asistencia humanitaria|cortes? (de )?(agua|luz|electricidad))\b/
const maxFeedBytes = 1024 * 1024
const roadRestriction = /\b(estado vial|vias? (?:anegadas?|reabiertas?|habilitadas?|afectadas?)|cortes? (?:de (?:vias?|carreteras?))|circulacion (?:cerrada|restringida|controlada)|perdida de calzada|paso (?:restringido|controlado))\b/
const recoveryUpdate = /\b(reaperturas?|reabri\w*|restableci\w*|rehabilita\w*|paso parcial|retiro de (escombros|palizada)|limpieza de (vias|barrios|viviendas)|entrega de (kits|ayuda humanitaria))\b/
const encoder = new TextEncoder()
const parser = new XMLParser({ parseTagValue: false, processEntities: false })
const entities: Record<string, string> = { amp: '&', quot: '"', apos: "'", nbsp: ' ', lt: '<', gt: '>', '#39': "'", '#8217': '’', '#038': '&' }

function plainText(value: unknown): string {
  return typeof value === 'string'
    ? value.replace(/<[^>]*>/g, ' ').replace(/&(amp|quot|apos|nbsp|lt|gt|#39|#8217|#038);/g, (_, key) =>
      entities[key] ?? ' ')
      .replace(/\s+/g, ' ').trim()
    : ''
}

function canonicalLink(value: unknown, feed: Feed): string | null {
  if (typeof value !== 'string') return null
  const url = URL.parse(value.replaceAll('&amp;', '&').trim())
  if (!url || url.protocol !== 'https:' || url.username || url.password || url.port) return null
  if (url.hostname !== feed.domain && url.hostname !== `www.${feed.domain}`) return null
  if (feed.source === 'el-universo' && !/^\/(?:comunidad|noticias)\/ecuador\//.test(url.pathname)) return null
  url.search = ''
  url.hash = ''
  url.pathname = url.pathname.replace(/\/+$/, '')
  if (url.pathname === '/' || url.href.length > 1024) return null
  return url.href
}

async function readFeed(response: Response): Promise<string> {
  if (!response.ok) throw new FeedReadError(`HTTP ${response.status}`)
  if (!response.body) throw new FeedReadError('empty response')
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let size = 0
  let xml = ''
  while (true) {
    const { value, done } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > maxFeedBytes) {
      await reader.cancel()
      throw new FeedReadError('response exceeds size limit')
    }
    xml += decoder.decode(value, { stream: true })
  }
  return xml + decoder.decode()
}

async function fetchFeed(url: string, timeout: number): Promise<string> {
  const response = await fetch(url, {
    redirect: 'error',
    signal: AbortSignal.timeout(timeout),
    headers: { accept: 'application/rss+xml, application/xml, text/xml' },
  })
  return readFeed(response)
}

async function scanFeed(feed: Feed, now: number): Promise<Candidate[]> {
  const xml = await fetchFeed(feed.url, 9000).catch(error => {
    if ('fallback' in feed) return fetchFeed(feed.fallback, 11_000)
    throw error
  })
  if (/<!DOCTYPE/i.test(xml)) throw new FeedReadError('unsupported feed format')
  const channel = parser.parse(xml)?.rss?.channel
  if (!channel || typeof channel !== 'object') throw new FeedReadError('invalid RSS channel')
  const items: FeedItem[] = Array.isArray(channel.item) ? channel.item : channel.item ? [channel.item] : []
  const candidates: Candidate[] = []
  const lowerBound = now - 7 * 24 * 60 * 60 * 1000

  for (const item of items.slice(0, 50)) {
    const date = typeof item.pubDate === 'string' ? Date.parse(item.pubDate) : NaN
    if (!Number.isFinite(date) || date < lowerBound || date > now + 3600000) continue
    const title = plainText(item.title).slice(0, 300)
    const url = canonicalLink(item.link, feed)
    if (!url || !title) continue
    const text = `${title} ${plainText(item.description).slice(0, 1800)} ${plainText(item.category)}`
      .normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
    if ((localPlace.test(text) || nationalPlace.test(text) || feed.source === 'quito-informa') &&
        (relevantImpact.test(text) || roadRestriction.test(text) || recoveryUpdate.test(text))) {
      candidates.push({ source: feed.source, title, canonical_url: url, published_at: new Date(date).toISOString() })
    }
  }
  return candidates
}

async function authorized(request: Request, key: string): Promise<boolean> {
  const timestamp = request.headers.get('x-news-scan-timestamp') ?? ''
  const signature = request.headers.get('x-news-scan-signature') ?? ''
  if (!/^\d{10}$/.test(timestamp) || !/^[a-f0-9]{64}$/.test(signature)) return false
  const age = Math.floor(Date.now() / 1000) - Number(timestamp)
  if (age < -5 || age > 90) return false

  const signingKey = await crypto.subtle.importKey('raw', encoder.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify'])
  const bytes = Uint8Array.from(signature.match(/../g)!, (pair) => Number.parseInt(pair, 16))
  return crypto.subtle.verify('HMAC', signingKey, bytes, encoder.encode(`alertaviva-news-scan:${timestamp}`))
}

Deno.serve(async (request) => {
  if (request.method !== 'POST') return Response.json({ error: 'method not allowed' }, { status: 405 })
  const key = Deno.env.get('NEWS_SCAN_SIGNING_KEY')
  if (!key || !await authorized(request, key)) return Response.json({ error: 'unauthorized' }, { status: 401 })
  const projectUrl = Deno.env.get('SUPABASE_URL')
  const serviceRole = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!projectUrl || !serviceRole) return Response.json({ error: 'database unavailable' }, { status: 503 })

  const now = Date.now()
  const results = await Promise.allSettled(feeds.map((feed) => scanFeed(feed, now)))
  const candidates = new Map<string, Candidate>()
  const unavailableSources: { source: string; reason: string }[] = []
  for (const [index, result] of results.entries()) {
    if (result.status === 'fulfilled') {
      for (const item of result.value) candidates.set(item.canonical_url, item)
    } else {
      const error: unknown = result.reason
      const reason = error instanceof FeedReadError ? error.message
        : error instanceof Error && error.name === 'TimeoutError' ? 'request timed out'
        : 'request or parser failure'
      const source = feeds[index].source
      unavailableSources.push({ source, reason })
      console.warn('News feed unavailable', source, reason)
    }
  }
  const feedsRead = feeds.length - unavailableSources.length
  if (feedsRead === 0) return Response.json({ error: 'feeds unavailable', unavailableSources }, { status: 502 })

  let inserted = 0
  const items = [...candidates.values()]
  for (let offset = 0; offset < items.length; offset += 200) {
    try {
      const response = await fetch(`${projectUrl}/rest/v1/rpc/ingest_news_scan`, {
        method: 'POST',
        signal: AbortSignal.timeout(8000),
        headers: { apikey: serviceRole, authorization: `Bearer ${serviceRole}`, 'content-type': 'application/json' },
        body: JSON.stringify({ p_items: items.slice(offset, offset + 200) }),
      })
      if (!response.ok) throw new Error('ingestion failed')
      inserted += await response.json() as number
    } catch {
      console.error('News inbox write failed')
      return Response.json({ error: 'inbox unavailable' }, { status: 502 })
    }
  }

  return Response.json({ feedsRead, feedsFailed: unavailableSources.length, unavailableSources, candidates: candidates.size, inserted })
})
