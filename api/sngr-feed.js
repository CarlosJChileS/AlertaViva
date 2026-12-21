const sources = [
  'https://www.gestionderiesgos.gob.ec/category/noticias/feed/',
  'https://www.gestionderiesgos.gob.ec/feed/',
]
const maximumBytes = 1024 * 1024
const ministryFeeds = new Map([
  ['mit', 'https://www.mit.gob.ec/feed/'],
  ['msp', 'https://www.salud.gob.ec/feed/'],
  ['mdh', 'https://www.desarrollohumano.gob.ec/feed/'],
])

export async function readFeed(url) {
  const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(4500) })
  if (!response.ok || !response.body) throw new Error('Feed unavailable')
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let body = ''
  let bytes = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    bytes += value.byteLength
    if (bytes > maximumBytes) {
      await reader.cancel()
      throw new Error('Feed too large')
    }
    body += decoder.decode(value, { stream: true })
  }
  const xml = body + decoder.decode()
  if (!/<rss[\s>]/i.test(xml) || /<!DOCTYPE/i.test(xml)) throw new Error('Invalid RSS')
  return xml
}

export async function GET(request) {
  const sourceId = new URL(request.url).searchParams.get('source')
  const ministryFeed = ministryFeeds.get(sourceId)
  if (sourceId !== null && !ministryFeed) return Response.json({ error: 'Fuente desconocida.' }, { status: 404 })
  for (const source of ministryFeed ? [ministryFeed] : sources) {
    try {
      return new Response(await readFeed(source), {
        headers: {
          'content-type': 'application/rss+xml; charset=utf-8',
          'x-content-type-options': 'nosniff',
          'cache-control': 'public, max-age=0, s-maxage=600, stale-if-error=3600',
        },
      })
    } catch {
      // Try the other official channel if this endpoint is unavailable.
    }
  }
  return Response.json({ error: 'El canal oficial no respondió.' }, { status: 502 })
}
