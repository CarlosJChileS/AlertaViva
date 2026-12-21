import type { LatLngTuple } from 'leaflet'
import { requestWithTimeout } from '../request'

export const alertFeed = 'https://cap-sources.s3.amazonaws.com/ec-inamhi-es/rss.xml'
const namespace = 'urn:oasis:names:tc:emergency:cap:1.2'

export type OfficialAlert = {
  id: string
  headline: string
  description: string
  instruction: string
  severity: string
  area: string
  starts?: string
  polygons?: LatLngTuple[][]
  issued: string
  expires: string
  source: string
}

const field = (element: Document | Element, name: string) =>
  element.getElementsByTagNameNS(namespace, name)[0]?.textContent?.trim() ?? ''

async function loadXml(url: string, signal: AbortSignal) {
  const content = await requestWithTimeout(url, signal, 7000, async response => {
    if (!response.ok) throw new Error('INAMHI no está disponible.')
    return response.text()
  })
  if (content.length > 600_000) throw new Error('El documento de alertas es demasiado grande.')
  const xml = new DOMParser().parseFromString(content, 'application/xml')
  if (xml.querySelector('parsererror')) throw new Error('Formato de alerta inesperado.')
  return xml
}

function documentLink(value: string) {
  try {
    const base = new URL(alertFeed)
    const url = new URL(value, base)
    if (url.origin === base.origin && /^\/ec-inamhi-es\/[\d-]+\.xml$/.test(url.pathname)) return url.href
  } catch {
    return null
  }
  return null
}

export async function loadAlerts(signal: AbortSignal) {
  const feed = await loadXml(alertFeed, signal)
  if (feed.documentElement.localName !== 'rss') throw new Error('Formato de alertas inesperado.')
  const sources = [...new Set(Array.from(feed.querySelectorAll('item link'), link => documentLink(link.textContent?.trim() ?? '')).filter(
    (link): link is string => Boolean(link),
  ))].slice(0, 32)
  const results = await Promise.allSettled(sources.map(async source => ({ source, xml: await loadXml(source, signal) })))
  const parsed = results.flatMap(result => result.status === 'fulfilled' ? [result.value] : [])
  const incomplete = parsed.length < sources.length
  if (incomplete && !parsed.length) throw new Error('No se pudieron consultar los documentos de INAMHI.')
  const superseded = new Set(parsed.flatMap(({ xml }) => {
    if (field(xml, 'status') !== 'Actual' || !['Update', 'Cancel'].includes(field(xml, 'msgType'))) return []
    return field(xml, 'references').split(/\s+/).map(reference => reference.split(',')[1]).filter(Boolean)
  }))
  const now = Date.now()
  const alerts = parsed.flatMap(({ source, xml }): OfficialAlert[] => {
    const id = field(xml, 'identifier')
    if (!id || superseded.has(id) || field(xml, 'status') !== 'Actual' || field(xml, 'scope') !== 'Public') return []
    if (!['Alert', 'Update'].includes(field(xml, 'msgType'))) return []
    const blocks = Array.from(xml.getElementsByTagNameNS(namespace, 'info'))
    const info = blocks.find(block => field(block, 'language').startsWith('es')) ?? blocks[0]
    if (!info) return []
    const expires = field(info, 'expires')
    const issued = field(xml, 'sent')
    const starts = ['onset', 'effective'].map(name => field(info, name))
      .find(time => Number.isFinite(Date.parse(time))) ?? issued
    if (!(Date.parse(expires) > now && Date.parse(issued) <= now)) return []
    const polygons = Array.from(info.getElementsByTagNameNS(namespace, 'polygon')).flatMap(node => {
      const points = (node.textContent ?? '').trim().split(/\s+/).map(pair => pair.split(',').map(Number))
      if (points.length < 4 || !points.every(point => point.length === 2 &&
        Number.isFinite(point[0]) && Math.abs(point[0]) <= 90 &&
        Number.isFinite(point[1]) && Math.abs(point[1]) <= 180)) return []
      return [points as LatLngTuple[]]
    })
    const area = Array.from(info.getElementsByTagNameNS(namespace, 'areaDesc'))
      .map(element => element.textContent?.trim())
      .filter(Boolean).join(', ')
    return [{
      id,
      headline: field(info, 'headline') || field(info, 'event'),
      description: field(info, 'description'),
      instruction: field(info, 'instruction'),
      severity: field(info, 'severity'),
      area,
      starts,
      polygons,
      issued,
      expires,
      source,
    }]
  })
  return { alerts: alerts.sort((a, b) => Date.parse(b.issued) - Date.parse(a.issued)), incomplete }
}
