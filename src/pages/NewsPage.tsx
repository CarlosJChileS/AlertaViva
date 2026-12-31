import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { latLng } from 'leaflet'
import { ArrowDown, CalendarDays, Crosshair, Droplets, ExternalLink, Filter, MapPin, Newspaper, Search, X } from 'lucide-react'
import type { ManabiNewsCategory, ManabiNewsItem } from '@/integrations/news/manabi'
import { useOfficialOperations } from '@/components/reports/OfficialOperationsLinks'
import { AuthorityBulletinList, useAuthorityBulletins } from '@/integrations/official/AuthorityBulletins'
import { manabiCatalog } from '@/integrations/manabiCatalog'
import { SourceMedia } from '@/components/media/SourceMedia'
import { AidSituation } from '@/components/reports/AidSituation'
import { usePublishedNews } from '@/integrations/news/usePublishedNews'
import { provinces, searchText } from '@/integrations/ecuador'
import { provincialBriefs, type ProvincialBrief } from '@/integrations/news/provincialBriefs'
import { isAidNews } from '@/integrations/news/aidNews'
import { NearbyNewsMap } from '@/components/reports/NearbyNewsMap'
import { useDeviceLocation } from '@/integrations/useDeviceLocation'
import { NewsFollowUp } from '@/components/reports/NewsFollowUp'
import { followUpLabels } from '@/integrations/news/followUp'
import { useNewsFollowUps } from '@/integrations/news/FollowUpProvider'

type NewsEntry = (ManabiNewsItem | ProvincialBrief) & { bulletinAreas?: readonly string[]; nationwide?: boolean; roadReport?: boolean }
type NewsResult = { item: NewsEntry; distance?: number }
const newsBatchSize = 12
const distanceFormat = new Intl.NumberFormat('es-EC', { maximumFractionDigits: 1 })
const nearbyRadius = 50

const categoryLabels: Record<ManabiNewsCategory, string> = {
  rain: 'Lluvias',
  bridge: 'Puentes',
  road: 'Vías',
  flood: 'Inundaciones',
  overflow: 'Desbordamientos reportados',
  landslide: 'Deslizamientos',
  river: 'Ríos',
  watch: 'Zonas en seguimiento',
  aidGap: 'Necesidades de ayuda',
  service: 'Servicios básicos',
  coast: 'Oleaje',
  earthquake: 'Sismos',
  volcanic: 'Actividad volcánica',
  wildfire: 'Incendios forestales',
  tsunami: 'Tsunami',
  storm: 'Tormentas',
  drought: 'Sequía',
  other: 'Otros incidentes',
}

const timeZone = 'America/Guayaquil'
const localDate = new Intl.DateTimeFormat('es-EC', { dateStyle: 'medium', timeZone })
const isoDate = new Intl.DateTimeFormat('sv-SE', { dateStyle: 'short', timeZone })
const dateTime = (value: string) => new Date(value.length === 10 ? `${value}T00:00:00-05:00` : value)

function NewsLinks({ title, links }: { title: string; links: readonly { label: string; url: string }[] }) {
  return (
    <div className="news-feed-links">
      <p><strong>{title}</strong></p>
      <ul>{links.map(({ url, label }) => <li key={url}><a href={url} target="_blank" rel="noreferrer">{label}</a></li>)}</ul>
    </div>
  )
}

function NewsCard({ item, today, distance }: { item: NewsEntry; today: string; distance?: number }) {
  const { title, canton, eventDate, publishedAt, category, summary, origin, relevanceThrough, sources, media } = item
  const originLabel = origin === 'official' ? 'Fuente oficial' : origin === 'community' ? 'Testimonio comunitario' : 'Cobertura y comunicados'
  return (
    <article className="panel news-feed-card" aria-labelledby={`noticia-${item.id}`}>
      <p className="news-feed-meta" data-category={category}><Droplets size={16} aria-hidden="true" />{categoryLabels[category]} · {originLabel}{item.reviewed && ' · Verificada por AlertaViva'}</p>
      <h2 className="panel__title" id={`noticia-${item.id}`} tabIndex={-1}>{title}</h2>
      <p className="field__hint news-feed-place"><MapPin size={14} aria-hidden="true" />{canton}{item.province && item.province !== canton && ` · ${item.province}`} · Publicado el <time dateTime={publishedAt}>{localDate.format(dateTime(publishedAt))}</time></p>
      {distance !== undefined && <p className="news-feed-distance">{distance < 0.1 ? 'A menos de 100 m' : `A ${distanceFormat.format(distance)} km en línea recta`}</p>}
      <p className="panel__body">{summary}</p>
      <NewsFollowUp id={item.id} />
      {'latitude' in item && <AidSituation item={item} />}
      {eventDate && <p className="field__hint">Hecho reportado el <time dateTime={eventDate}>{localDate.format(dateTime(eventDate))}</time></p>}
      {relevanceThrough && today > relevanceThrough && <p className="field__hint">Estado actual pendiente de revisión.</p>}
      <div className="button-row">
        {'latitude' in item ? <Link className="button button--secondary" to={`/mapa?incidente=${encodeURIComponent(item.id)}`}
          aria-label={`Ver en el mapa: ${title}`}>Ver en el mapa</Link>
          : item.roadReport ? <Link className="button button--secondary" to="/mapa?capa=vias&provincia=ecuador">Ver mapa vial</Link>
          : item.bulletinAreas && item.bulletinAreas.length > 1 ? item.bulletinAreas.map(area =>
            <Link key={area} to={`/mapa?provincia=${encodeURIComponent(area)}`}>Mapa de {area}</Link>)
          : item.province === 'Ecuador' || !item.province ? null
          : <Link className="button button--secondary" to={`/mapa?provincia=${encodeURIComponent(item.province)}`}>Ver mapa de {item.province}</Link>}
        {item.needs?.length || item.aidReceived?.length ? (
          <Link className="button button--secondary" to={`/mapa?red=${encodeURIComponent(item.id)}`}>
            Ver ficha de asistencia
          </Link>
        ) : null}
      </div>
      <NewsLinks title="Fuentes" links={sources} />
      {media?.length ? <SourceMedia links={media} inline /> : null}
    </article>
  )
}

function NewsResults({ items, today }: { items: NewsResult[]; today: string }) {
  const [limit, setLimit] = useState(newsBatchSize)
  const nextTitle = useRef<string | null>(null)
  const visible = items.slice(0, limit)

  useEffect(() => {
    if (nextTitle.current) document.getElementById(nextTitle.current)?.focus()
    nextTitle.current = null
  }, [limit])

  return <>
    <p className="field__hint" role="status">
      {items.length ? `Mostrando ${visible.length} de ${items.length} publicaciones` : 'No hay noticias que coincidan con la búsqueda.'}
    </p>
    <section className="news-feed-grid" aria-label="Publicaciones de Ecuador">
      {visible.map(({ item, distance }) => <NewsCard key={item.id} item={item} today={today} distance={distance} />)}
    </section>
    {items.length > limit && <div className="news-feed-more">
      <button className="button button--secondary" type="button" onClick={() => {
        nextTitle.current = `noticia-${items[limit].item.id}`
        setLimit(limit + newsBatchSize)
      }}><ArrowDown size={17} aria-hidden="true" /> Ver más noticias</button>
    </div>}
  </>
}

export function NewsPage() {
  const { lookup } = useNewsFollowUps()
  const [params, setParams] = useSearchParams()
  const aidOnly = params.get('tema') === 'ayuda'
  const published = usePublishedNews()
  const authorityFeed = useAuthorityBulletins()
  const roadReport = useOfficialOperations().snapshot?.data.roads
  const items = useMemo(() => {
    const editorial: NewsEntry[] = [...manabiCatalog, ...published, ...provincialBriefs]
    const urls = new Set(editorial.flatMap(item => item.sources.map(source => source.url.replace(/\/$/, ''))))
    const snapshot = authorityFeed.snapshot?.data
    const bulletins: NewsEntry[] = [...snapshot?.items ?? [], ...snapshot?.pressItems ?? []].flatMap(item => {
      const publishedAt = item.publishedAt
      if (!publishedAt || !Number.isFinite(Date.parse(publishedAt)) || urls.has(item.url.replace(/\/$/, ''))) return []
      const bulletinAreas = item.provinces ?? []
      return [{
        id: `comunicado-${item.url}`,
        title: item.title,
        summary: item.press ? `Publicación de ${item.source}.` : `Comunicado de ${item.source}.`,
        category: item.category ?? (item.source === 'INOCAR' ? 'coast' : 'other'),
        canton: bulletinAreas.join(', ') || (item.nationwide ? 'Ecuador' : 'Cobertura sin especificar'),
        province: bulletinAreas.length === 1 ? bulletinAreas[0] : 'Ecuador',
        bulletinAreas,
        nationwide: item.nationwide,
        origin: item.press ? undefined : 'official',
        eventDate: '',
        publishedAt,
        sources: [{ label: item.press ? `Leer en ${item.source}` : `Leer el comunicado de ${item.source}`, url: item.url }],
      }]
    })
    const roadDate = roadReport?.title.match(/(\d{2})\/(\d{2})\/(\d{4})$/)
    if (roadReport && roadDate) {
      const [, day, month, year] = roadDate
      bulletins.push({
        id: `parte-vial-${year}-${month}-${day}`,
        title: roadReport.title, summary: 'Parte oficial del MIT con las novedades de circulación de la Red Vial Estatal al corte publicado.',
        category: 'road', origin: 'official', canton: 'Ecuador', province: 'Ecuador', roadReport: true,
        bulletinAreas: [], nationwide: true, eventDate: '', publishedAt: `${year}-${month}-${day}`,
        sources: [{ label: 'Ver el parte vial del MIT', url: roadReport.url }],
      })
    }
    return [...editorial, ...bulletins].sort(
      (left, right) => dateTime(right.publishedAt).getTime() - dateTime(left.publishedAt).getTime(),
    )
  }, [published, authorityFeed.snapshot, roadReport])
  const scopedItems = aidOnly ? items.filter(isAidNews) : items
  const categories = Array.from(new Set(scopedItems.map(({ category }) => category)))
    .sort((left, right) => categoryLabels[left].localeCompare(categoryLabels[right], 'es'))
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<ManabiNewsCategory | ''>('')
  const [followUpStatus, setFollowUpStatus] = useState('')
  const requestedProvince = params.get('provincia')
  const province = provinces.find(({ name }) => name === requestedProvince)?.name ?? ''
  function setProvince(value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set('provincia', value)
    else next.delete('provincia')
    setParams(next, { replace: true, preventScrollReset: true })
  }
  const [recent, setRecent] = useState(false)
  const { position, locating, locationError, locate, removeLocation } = useDeviceLocation()
  const today = isoDate.format(new Date())
  const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000
  const terms = searchText(search).split(/\s+/).filter(Boolean)
  const filtered = scopedItems.filter(item => (!category || item.category === category) &&
    (!followUpStatus || (lookup(item.id)?.status ?? 'unknown') === followUpStatus) &&
    (!province || (item.bulletinAreas ? item.nationwide || item.bulletinAreas.includes(province) : (item.province ?? 'Manabí') === province)) &&
    (!recent || dateTime(item.publishedAt).getTime() >= cutoff) &&
    terms.every(term => searchText(`${item.title} ${item.canton} ${item.province ?? 'Manabí'} ${item.summary}`).includes(term)))
  const results = filtered.map((item): NewsResult => ({
    item,
    distance: position && 'latitude' in item
      ? latLng(position).distanceTo([item.latitude, item.longitude]) / 1000
      : undefined,
  })).sort((left, right) => (left.distance ?? Infinity) - (right.distance ?? Infinity))
  const nearby = results.flatMap(({ item, distance }) => distance !== undefined && distance <= nearbyRadius && 'latitude' in item ? [item] : [])

  return (
    <div className="page news-page">
      <section className="section page-intro">
        <span className="page-intro__icon"><Newspaper aria-hidden="true" size={24} /></span>
        <h1 className="section__title">{aidOnly ? 'Noticias de ayuda' : 'Noticias de Ecuador'}</h1>
        <Link to="/informes">Informes oficiales de Gestión de Riesgos</Link>
        <Link to="/fuentes-oficiales">Consultar fuentes oficiales de Ecuador</Link>
        <p className="section__subtitle">{aidOnly ? 'Sigue las necesidades documentadas y las entregas de asistencia.' : 'Consulta alertas, afectaciones y ayuda por provincia o tipo de amenaza.'}</p>
        <div className="button-row">
          <button type="button" className="button button--secondary" aria-pressed={aidOnly} onClick={() => {
            const next = new URLSearchParams(params)
            if (aidOnly) next.delete('tema')
            else next.set('tema', 'ayuda')
            setCategory('')
            setParams(next)
          }}>{aidOnly ? 'Ver todas las noticias' : 'Noticias de ayuda'}</button>
          <Link className="button button--secondary" to="/mapa?provincia=ecuador"><MapPin aria-hidden="true" size={16} /> Ver mapa nacional</Link>
          <a className="button button--secondary" href="https://www.gestionderiesgos.gob.ec/sitrep-eventos-de-lluvias-por-alerta-roja/" target="_blank" rel="noreferrer"><ExternalLink aria-hidden="true" size={16} /> Informes de Gestión de Riesgos</a>
        </div>
      </section>
      <details className="map-layer-options">
        <summary>Comunicados del MSP y otras autoridades</summary>
        <AuthorityBulletinList feed={authorityFeed} />
      </details>
      <section className="panel news-location" aria-labelledby="news-location-title">
        <h2 className="panel__title" id="news-location-title"><Crosshair size={20} aria-hidden="true" /> Noticias cerca de ti</h2>
        {!position && <p className="field__hint">Usa tu ubicación para ver primero las noticias más cercanas.</p>}
        <div className="button-row">
          <button type="button" className="button button--primary" disabled={locating} onClick={() => locate()}>
            <Crosshair size={17} aria-hidden="true" /> {locating ? 'Buscando tu ubicación…' : position ? 'Actualizar ubicación' : 'Usar mi ubicación'}
          </button>
          {position && <button type="button" className="button button--secondary" disabled={locating} onClick={removeLocation}>Quitar mi ubicación</button>}
        </div>
        {locationError && <p className="field__hint" role="status">{locationError}</p>}
        {position && <>
          <p className="field__hint" role="status">{nearby.length > 0
            ? `${nearby.length} ${nearby.length === 1 ? 'noticia' : 'noticias'} a 50 km o menos con los filtros actuales.`
            : 'No encontramos noticias a 50 km o menos con los filtros actuales. La lista sigue ordenada por distancia.'}</p>
          <NearbyNewsMap key={position.join(',')} position={position} news={nearby.slice(0, 8)} />
          <p className="field__hint">Azul: tu ubicación. Naranja: hasta ocho noticias cercanas. Los puntos de las noticias son aproximados.</p>
        </>}
      </section>
      <div className="map-toolbar" role="search" aria-label="Filtros de noticias">
        <label className="field">
          <span className="field__label"><Search size={17} aria-hidden="true" /> Buscar noticias</span>
          <input className="input" type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Cantón, vía o tema" />
        </label>
        <label className="field">
          <span className="field__label"><Filter size={17} aria-hidden="true" /> Filtrar por tema</span>
          <select className="select" value={category} onChange={event => setCategory(event.target.value as ManabiNewsCategory | '')}>
            <option value="">Todos los temas</option>
            {categories.map(key => <option key={key} value={key}>{categoryLabels[key]}</option>)}
          </select>
        </label>
        <label className="field">
          <span className="field__label"><MapPin size={17} aria-hidden="true" /> Provincia de la noticia</span>
          <select className="select" value={province} onChange={event => setProvince(event.target.value)}>
            <option value="">Todas las provincias</option>
            {provinces.map(({ name }) => <option key={name}>{name}</option>)}
          </select>
        </label>
        <label className="field">
          <span className="field__label">Estado de seguimiento</span>
          <select className="select" value={followUpStatus} onChange={event => setFollowUpStatus(event.target.value)}>
            <option value="">Todos los estados</option>
            {Object.entries(followUpLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <div className="button-row news-page__filter-actions">
          <button className="button button--secondary" type="button" aria-pressed={recent} onClick={() => setRecent(value => !value)}>
            <CalendarDays aria-hidden="true" size={17} /> Últimos 7 días
          </button>
          {(search || category || province || recent || followUpStatus) && <button type="button" className="button button--secondary" onClick={() => {
            setSearch('')
            setCategory('')
            setProvince('')
            setRecent(false)
            setFollowUpStatus('')
          }}><X aria-hidden="true" size={17} /> Limpiar filtros</button>}
        </div>
      </div>
      <NewsResults key={JSON.stringify([aidOnly, terms, category, province, recent, followUpStatus, position])} items={results} today={today} />
    </div>
  )
}
