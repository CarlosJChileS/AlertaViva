import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import type { ManabiNewsCategory, ManabiNewsItem } from '@/integrations/news/manabi'
import { manabiCatalog } from '@/integrations/manabiCatalog'
import { SourceMedia } from '@/components/media/SourceMedia'
import { AidSituation } from '@/components/reports/AidSituation'
import { usePublishedNews } from '@/integrations/news/usePublishedNews'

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
  other: 'Otros incidentes',
}

const timeZone = 'America/Guayaquil'
const localDate = new Intl.DateTimeFormat('es-EC', { dateStyle: 'medium', timeZone })
const isoDate = new Intl.DateTimeFormat('sv-SE', { dateStyle: 'short', timeZone })
const dateTime = (value: string) => new Date(value.length === 10 ? `${value}T00:00:00-05:00` : value)

const normalizeSearch = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

function NewsLinks({ title, links }: { title: string; links: readonly { label: string; url: string }[] }) {
  return (
    <div className="news-feed-links">
      <p><strong>{title}</strong></p>
      <ul>{links.map(({ url, label }) => <li key={url}><a href={url} target="_blank" rel="noreferrer">{label}</a></li>)}</ul>
    </div>
  )
}

function NewsCard({ item, today }: { item: ManabiNewsItem; today: string }) {
  const { title, canton, eventDate, publishedAt, category, summary, origin, relevanceThrough, sources, media } = item
  const originLabel = origin === 'official' ? 'Fuente oficial' : origin === 'community' ? 'Testimonio comunitario' : 'Cobertura y comunicados'
  return (
    <article className="panel news-feed-card" aria-labelledby={`noticia-${item.id}`}>
      <p className="news-feed-meta">{categoryLabels[category]} · {originLabel}{item.reviewed && ' · Verificada por AlertaViva'}</p>
      <h2 className="panel__title" id={`noticia-${item.id}`}>{title}</h2>
      <p className="field__hint">{canton} · Publicado el <time dateTime={publishedAt}>{localDate.format(dateTime(publishedAt))}</time></p>
      <p className="panel__body">{summary}</p>
      <AidSituation item={item} />
      {eventDate && <p className="field__hint">Hecho reportado el <time dateTime={eventDate}>{localDate.format(dateTime(eventDate))}</time></p>}
      {relevanceThrough && today > relevanceThrough && <p className="field__hint">Estado actual pendiente de revisión.</p>}
      <div className="button-row">
        <Link className="button button--secondary" to={`/mapa?incidente=${encodeURIComponent(item.id)}`}
          aria-label={`Ver en el mapa: ${title}`}>
          Ver en el mapa
        </Link>
        {item.needs?.length || item.aidReceived?.length ? (
          <Link className="button button--secondary" to={`/mapa?red=${encodeURIComponent(item.id)}`}>
            Ver ficha de asistencia
          </Link>
        ) : null}
      </div>
      <NewsLinks title="Fuentes" links={sources} />
      {media?.length ? <SourceMedia links={media} inline /> : <p className="field__hint">Material visual pendiente de verificar.</p>}
    </article>
  )
}

export function NewsPage() {
  const published = usePublishedNews()
  const items = useMemo(() => [...manabiCatalog, ...published].sort(
    (left, right) => dateTime(right.publishedAt).getTime() - dateTime(left.publishedAt).getTime(),
  ), [published])
  const categories = Array.from(new Set(items.map(({ category }) => category)))
    .sort((left, right) => categoryLabels[left].localeCompare(categoryLabels[right], 'es'))
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<ManabiNewsCategory | ''>('')
  const query = normalizeSearch(search.trim())
  const filtered = items.filter(item => (!category || item.category === category) &&
    normalizeSearch(`${item.title} ${item.canton} ${item.summary}`).includes(query))
  const today = isoDate.format(new Date())

  return (
    <div className="page">
      <section className="section">
        <h1 className="section__title">Noticias de Manabí</h1>
        <p className="section__subtitle">Información fechada sobre lluvias, vías, ríos y necesidades de ayuda. Consulta las fuentes para verificar el estado actual.</p>
        <div className="button-row"><Link className="button button--secondary" to="/mapa">Ver mapa de Manabí</Link></div>
      </section>
      <div className="map-filters" aria-label="Filtros de noticias">
        <label className="field">
          <span className="field__label">Buscar noticias</span>
          <input className="input" type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Cantón, vía o tema" />
        </label>
        <label className="field">
          <span className="field__label">Filtrar por tema</span>
          <select className="select" value={category} onChange={event => setCategory(event.target.value as ManabiNewsCategory | '')}>
            <option value="">Todos los temas</option>
            {categories.map(key => <option key={key} value={key}>{categoryLabels[key]}</option>)}
          </select>
        </label>
      </div>
      <p className="field__hint" role="status">
        {filtered.length ? `${filtered.length} ${filtered.length === 1 ? 'publicación' : 'publicaciones'}` : 'No hay noticias que coincidan con la búsqueda.'}
      </p>
      <section className="news-feed-grid" aria-label="Publicaciones de Manabí">
        {filtered.map(item => <NewsCard key={item.id} item={item} today={today} />)}
      </section>
    </div>
  )
}
