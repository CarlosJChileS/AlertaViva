import { useEffect, useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { Construction, Cross, HandHeart, ShieldAlert, Siren, Waves, Zap } from 'lucide-react'
import { renderToStaticMarkup } from 'react-dom/server'
import { divIcon } from 'leaflet'
import { SourceStatus } from '@/components/ui/SourceStatus'
import { GroupedMapPoint } from '@/components/reports/GroupedMapPoints'
import { provinces, type Province } from '../ecuador'
import { formatSourceTime, usePublicSnapshot } from '../usePublicSnapshot'

type Bulletin = {
  category?: import('@/integrations/news/manabi').ManabiNewsCategory
  press?: boolean
  source: string
  title: string
  url: string
  publishedAt: string | null
  provinces?: Province['name'][]
  nationwide?: boolean
  startsOn?: string
  endsOn?: string
}
type BulletinSnapshot = { checkedAt: number; unavailable: string[]; items: Bulletin[]; pressItems?: Bulletin[] }
const shortDate = new Intl.DateTimeFormat('es-EC', { dateStyle: 'medium', timeZone: 'UTC' })
const continentalDate = new Intl.DateTimeFormat('sv-SE', { dateStyle: 'short', timeZone: 'America/Guayaquil' })
const galapagosDate = new Intl.DateTimeFormat('sv-SE', { dateStyle: 'short', timeZone: 'Pacific/Galapagos' })
const sourceIcons = {
  'MSP': [Cross, '#0e655a'],
  'ARCSA': [ShieldAlert, '#6d28a5'],
  'Gestión de Riesgos': [Siren, '#934b0e'],
  'ECU 911': [Siren, '#a42a2a'],
  'MIT': [Construction, '#9c3815'],
  'Desarrollo Humano': [HandHeart, '#116648'],
  'CNEL EP': [Zap, '#895500'],
  'INOCAR': [Waves, '#08698b'],
} as const

async function loadBulletins(signal: AbortSignal): Promise<BulletinSnapshot> {
  const response = await fetch('/api/authority-bulletins', { signal })
  if (!response.ok) throw new Error('No se pudo consultar a las autoridades.')
  return response.json()
}

export function useAuthorityBulletins() {
  return usePublicSnapshot('authority-bulletins', loadBulletins)
}

function matchesProvince(item: Bulletin, province: Province['name']) {
  return item.nationwide || Boolean(item.provinces?.includes(province))
}

function validity(item: Bulletin, now: number, province?: Province['name']) {
  const today = (province === 'Galápagos' ? galapagosDate : continentalDate).format(now)
  if (item.startsOn && item.startsOn > today) return 'Programado'
  if (item.endsOn && item.endsOn < today) return 'Vencido'
  return item.startsOn && item.endsOn ? 'Vigente según las fechas publicadas' : 'Vigencia no informada'
}

function BulletinDates({ item, now, province }: { item: Bulletin; now: number; province?: Province['name'] }) {
  return <>
    <p className="field__hint"><strong>{validity(item, now, province)}</strong>
      {item.publishedAt && <> · Publicado <time dateTime={item.publishedAt}>{formatSourceTime(Date.parse(item.publishedAt))}</time></>}
    </p>
    {item.startsOn && item.endsOn && <p className="field__hint">
      Del <time dateTime={item.startsOn}>{shortDate.format(new Date(item.startsOn))}</time> al <time dateTime={item.endsOn}>{shortDate.format(new Date(item.endsOn))}</time>
    </p>}
  </>
}

function useBulletinClock() {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const update = () => setNow(Date.now())
    const timer = window.setInterval(update, 60_000)
    document.addEventListener('visibilitychange', update)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', update)
    }
  }, [])
  return now
}

export function AuthorityBulletins() {
  const feed = useAuthorityBulletins()
  return <AuthorityBulletinList feed={feed} />
}

export function AuthorityBulletinList({ feed, province }: { feed: ReturnType<typeof useAuthorityBulletins>; province?: Province['name'] }) {
  const { snapshot, status, retry } = feed
  const now = useBulletinClock()
  const [source, setSource] = useState('')
  const [expanded, setExpanded] = useState(false)
  const data = snapshot?.data
  const scoped = (data?.items ?? []).filter(item => !province || matchesProvince(item, province))
  const sources = [...new Set(scoped.map(item => item.source))]
  const selectedSource = sources.includes(source) ? source : ''
  const items = scoped.filter(item => !selectedSource || item.source === selectedSource)
  const visible = expanded ? items : items.slice(0, 5)
  const heading = useId()

  return <section className="panel stack" aria-labelledby={heading}>
    <h2 className="panel__title" id={heading}>Boletines de autoridades{province ? ` · ${province}` : ''}</h2>
    {sources.length > 0 && <label className="field">
      <span className="field__label">Autoridad</span>
      <select className="select" value={selectedSource} onChange={event => { setSource(event.target.value); setExpanded(false) }}>
        <option value="">Todas las autoridades</option>
        {sources.map(name => <option key={name}>{name}</option>)}
      </select>
    </label>}
    {visible.length > 0 && <ul className="map-point-list">
      {visible.map(item => <li key={item.url} className="authority-bulletin">
        <p className="field__hint">{item.source}</p>
        <a href={item.url} target="_blank" rel="noreferrer">{item.title}</a>
        <BulletinDates item={item} now={now} province={province} />
      </li>)}
    </ul>}
    {items.length > 5 && <button type="button" className="button button--secondary" aria-expanded={expanded}
      onClick={() => setExpanded(value => !value)}>{expanded ? 'Ver menos boletines' : 'Ver todos los boletines'}</button>}
    {data?.unavailable.length ? <p className="field__hint">Sin respuesta en la última consulta: {data.unavailable.join(', ')}.</p> : null}
    {status === 'ready' && !visible.length && <p className="field__hint">Sin publicaciones relacionadas en los canales consultados.</p>}
    <SourceStatus status={status} checkedAt={data?.checkedAt} retry={retry} />
    <Link to="/fuentes-oficiales" className="field__hint">Consultar el directorio de fuentes oficiales</Link>
  </section>
}

export function AuthorityBulletinLayer({ items, province }: { items: Bulletin[]; province?: Province['name'] }) {
  const now = useBulletinClock()
  return provinces.filter(area => !province || area.name === province).flatMap(area => items
    .filter(item => matchesProvince(item, area.name) && validity(item, now, area.name) !== 'Vencido')
    .map(item => {
      const [Icon, color] = sourceIcons[item.source as keyof typeof sourceIcons] ?? [ShieldAlert, '#0f625c']
      const status = validity(item, now, area.name)
      const icon = divIcon({
        className: 'news-marker authority-map-marker',
        html: `<span class="news-marker__symbol" style="background:${color}">${renderToStaticMarkup(<Icon size={18} aria-hidden="true" />)}</span>`,
        iconSize: [30, 30], iconAnchor: [15, 15], popupAnchor: [0, -14],
      })
      return <GroupedMapPoint key={`${area.name}:${item.url}`} position={[area.latitude, area.longitude]}
        icon={icon} title={`${item.source}: ${item.title}`} topic="official" symbol={Icon} color={color}
        status={status} date={item.publishedAt ?? item.startsOn}>
        <strong>{item.title}</strong>
        <p>{item.source} · {area.name}. Marcador de referencia provincial.</p>
        <BulletinDates item={item} now={now} province={area.name} />
        {item.source === 'INOCAR' && <p className="field__hint">Aviso para la costa o el área marítima descrita por INOCAR.</p>}
        <a href={item.url} target="_blank" rel="noreferrer">Ver publicación oficial de {item.source}</a>
      </GroupedMapPoint>
    }))
}
