import { useEffect, useRef, useState, type FormEvent } from 'react'
import { isDemoSession } from '@/lib/alertaviva'
import { listNewsReview, reviewNewsCandidate, type NewsCandidate } from '@/lib/newsReview'
import type { ManabiNewsCategory } from '@/integrations/news/manabi'
import { islandBounds, mainlandBounds, provinces } from '@/integrations/ecuador'
import { subscribeToRefresh } from '@/integrations/refresh'
import { scannedOfficialSources } from '@/integrations/official/sources'
import { NewsFollowUpEditor } from './NewsFollowUpEditor'
import '@/styles/news-review.css'

type ReviewAction = Parameters<typeof reviewNewsCandidate>[1]
type PublicationDetails = NonNullable<Parameters<typeof reviewNewsCandidate>[2]>

const cantons = [
  '24 de Mayo', 'Bolívar', 'Chone', 'El Carmen', 'Flavio Alfaro', 'Jama', 'Jaramijó',
  'Jipijapa', 'Junín', 'Manta', 'Montecristi', 'Olmedo', 'Paján', 'Pedernales', 'Pichincha',
  'Portoviejo', 'Puerto López', 'Rocafuerte', 'San Vicente', 'Santa Ana', 'Sucre', 'Tosagua',
]

const categories: Record<ManabiNewsCategory, string> = {
  rain: 'Lluvias', bridge: 'Puentes', road: 'Vías', flood: 'Inundaciones', overflow: 'Desbordes',
  landslide: 'Deslizamientos', river: 'Ríos', watch: 'Sectores en seguimiento',
  aidGap: 'Necesidades o acceso difícil', service: 'Servicios afectados', coast: 'Oleaje',
  earthquake: 'Sismos', volcanic: 'Actividad volcánica', wildfire: 'Incendios forestales',
  tsunami: 'Tsunamis', storm: 'Tormentas', drought: 'Sequía', other: 'Otros incidentes',
}
const statuses: Record<NewsCandidate['status'], string> = {
  pending: 'Pendiente', published: 'Publicada', dismissed: 'Descartada',
}
const sourceNames: Readonly<Record<string, string>> = {
  ...Object.fromEntries(Object.entries(scannedOfficialSources).map(([id, [name]]) => [id, name])),
  'el-diario': 'El Diario',
  'manabi-noticias': 'Manabí Noticias',
}
const formatter = new Intl.DateTimeFormat('es-EC', {
  dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Guayaquil',
})

function formatDate(value: string | null | undefined) {
  const date = value ? new Date(value) : null
  return date && Number.isFinite(date.valueOf()) ? formatter.format(date) : 'sin fecha confirmada'
}

function verifiedLink(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null
  } catch {
    return null
  }
}

function errorText(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback
}

function NewsCandidateCard({ candidate, locked, saving, onReview }: {
  candidate: NewsCandidate
  locked: boolean
  saving: boolean
  onReview: (action: ReviewAction, details?: PublicationDetails) => Promise<string | null>
}) {
  const [action, setAction] = useState<ReviewAction | null>(null)
  const [summary, setSummary] = useState('')
  const [category, setCategory] = useState<ManabiNewsCategory | ''>('')
  const [canton, setCanton] = useState('')
  const [province, setProvince] = useState('Manabí')
  const [lat, setLat] = useState('')
  const [lng, setLng] = useState('')
  const [verified, setVerified] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const sourceLink = verifiedLink(candidate.canonical_url)
  const latitude = Number(lat)
  const longitude = Number(lng)
  const locationBounds = province === 'Galápagos' ? islandBounds : mainlandBounds
  const coordinatesValid = lat.trim() !== '' && lng.trim() !== '' &&
    Number.isFinite(latitude) && latitude >= locationBounds.south && latitude <= locationBounds.north &&
    Number.isFinite(longitude) && longitude >= locationBounds.west && longitude <= locationBounds.east
  const mapUrl = coordinatesValid
    ? `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=13/${latitude}/${longitude}`
    : null

  function choose(next: ReviewAction | null) {
    setError(null)
    setAction(next)
  }

  function revise(change: () => void) {
    change()
    setVerified(false)
  }

  async function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (locked || !sourceLink) return
    if (!coordinatesValid || !canton.trim() || !category || !summary.trim() || !verified) {
      setError('Verifica el cantón y el punto en el mapa y confirma los datos de la fuente para publicar.')
      return
    }
    setError(null)
    const failure = await onReview('publish', { category, canton: `${canton.trim()} · ${province}`, latitude, longitude, summary: summary.trim() })
    if (failure) setError(failure)
    else choose(null)
  }

  async function dismiss() {
    if (locked) return
    setError(null)
    const failure = await onReview('dismiss')
    if (failure) setError(failure)
    else choose(null)
  }

  return (
    <article className="news-review__candidate">
      <div className="news-review__candidate-title">
        <h3 className="panel__title">{candidate.title}</h3>
        <span className="field__hint">{statuses[candidate.status]}</span>
      </div>
      <p className="field__hint">
        {sourceNames[candidate.source] ?? candidate.source} · Publicación: {formatDate(candidate.published_at)} · Detectada: {formatDate(candidate.discovered_at)}
      </p>
      {sourceLink && <a className="news-review__source" href={sourceLink} target="_blank" rel="noreferrer">Ver publicación original</a>}
      {!sourceLink && <p className="field__hint">El enlace de origen no es válido para publicar.</p>}
      {candidate.status === 'pending' && !action && (
        <div className="button-row">
          <button className="button button--secondary" type="button" onClick={() => choose('publish')} disabled={locked || !sourceLink}>Revisar para publicar</button>
          <button className="button button--secondary" type="button" onClick={() => choose('dismiss')} disabled={locked}>Descartar</button>
        </div>
      )}
      {candidate.status === 'pending' && action === 'publish' && (
        <form className="news-review__editor form" onSubmit={(event) => void publish(event)}>
          <label className="field">
            <span className="field__label">Resumen editorial</span>
            <textarea className="textarea" required value={summary} maxLength={1200}
              onChange={(event) => revise(() => setSummary(event.target.value))} disabled={locked} />
          </label>
          <div className="news-review__form-grid">
            <label className="field">
              <span className="field__label">Categoría editorial</span>
              <select className="select" value={category} onChange={(event) => revise(() => setCategory(event.target.value as ManabiNewsCategory | ''))} required disabled={locked}>
                <option value="">Seleccionar categoría</option>
                {Object.entries(categories).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
            <label className="field">
              <span className="field__label">Provincia</span>
              <select className="select" value={province} onChange={event => revise(() => {
                setProvince(event.target.value)
                setCanton('')
              })} required disabled={locked}>
                {provinces.map(({ name }) => <option key={name}>{name}</option>)}
              </select>
            </label>
            <label className="field">
              <span className="field__label">Cantón</span>
              {province === 'Manabí' ? (
                <select className="select" value={canton} onChange={event => revise(() => setCanton(event.target.value))} required disabled={locked}>
                  <option value="">Seleccionar cantón</option>
                  {cantons.map(value => <option key={value}>{value}</option>)}
                </select>
              ) : <input className="input" value={canton} maxLength={80} pattern="[^·]+" required disabled={locked}
                onChange={event => revise(() => setCanton(event.target.value))} />}
            </label>
            <label className="field">
              <span className="field__label">Latitud</span>
              <input className="input" type="number" step="any" min={locationBounds.south} max={locationBounds.north} value={lat}
                onChange={(event) => revise(() => setLat(event.target.value))} required disabled={locked} />
            </label>
            <label className="field">
              <span className="field__label">Longitud</span>
              <input className="input" type="number" step="any" min={locationBounds.west} max={locationBounds.east} value={lng}
                onChange={(event) => revise(() => setLng(event.target.value))} required disabled={locked} />
            </label>
          </div>
          <p className="field__hint">
            Usa coordenadas decimales de una referencia pública aproximada en el cantón indicado.
            {mapUrl && <> <a className="news-review__source" href={mapUrl} target="_blank" rel="noreferrer">Verificar ubicación en OpenStreetMap</a>.</>}
            {!coordinatesValid && lat !== '' && lng !== '' && ' Las coordenadas están fuera de la cobertura continental o insular seleccionada.'}
          </p>
          <label className="news-review__check">
            <input type="checkbox" checked={verified} onChange={(event) => setVerified(event.target.checked)} disabled={locked} required />
            Verifiqué la fuente, el cantón y que las coordenadas corresponden al lugar reportado.
          </label>
          <div className="button-row">
            <button className="button button--primary" type="submit" disabled={locked || !verified || !coordinatesValid}>{saving ? 'Publicando…' : 'Publicar noticia'}</button>
            <button className="button button--secondary" type="button" disabled={locked} onClick={() => choose(null)}>Cancelar</button>
          </div>
        </form>
      )}
      {candidate.status === 'pending' && action === 'dismiss' && (
        <div className="news-review__editor stack">
          <p className="field__hint">Confirma que quieres descartar este candidato de la bandeja editorial.</p>
          <div className="button-row">
            <button className="button button--danger" type="button" disabled={locked} onClick={() => void dismiss()}>
              {saving ? 'Descartando…' : 'Confirmar descarte'}
            </button>
            <button className="button button--secondary" type="button" disabled={locked} onClick={() => choose(null)}>Cancelar</button>
          </div>
        </div>
      )}
      {error && <p className="inline-error" role="alert">{error}</p>}
    </article>
  )
}

export function NewsReviewPanel({ offline }: { offline: boolean }) {
  const [items, setItems] = useState<NewsCandidate[]>([])
  const [demo, setDemo] = useState<boolean | null>(null)
  const [loading, setLoading] = useState(true)
  const [refresh, setRefresh] = useState(0)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [status, setStatus] = useState<NewsCandidate['status'] | ''>('pending')
  const [active, setActive] = useState<string | null>(null)
  const inFlight = useRef(false)

  useEffect(() => {
    if (offline) return
    let cancelled = false
    async function load() {
      try {
        const demoSession = await isDemoSession()
        if (cancelled) return
        setDemo(demoSession)
        if (demoSession) return
        const candidates = await listNewsReview()
        if (!cancelled) setItems(candidates)
      } catch (error) {
        if (!cancelled) setLoadError(errorText(error, 'No se pudo actualizar la bandeja editorial.'))
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    setLoading(true)
    setLoadError(null)
    void load()
    const unsubscribe = subscribeToRefresh(() => {
      if (!inFlight.current) setRefresh(value => value + 1)
    })
    return () => {
      cancelled = true
      unsubscribe()
    }
  }, [offline, refresh])

  async function review(item: NewsCandidate, action: ReviewAction, details?: PublicationDetails) {
    if (demo !== false || !navigator.onLine || loadError || inFlight.current || item.status !== 'pending') {
      return 'La bandeja editorial no está disponible para esta acción.'
    }
    inFlight.current = true
    setActive(item.canonical_url)
    setNotice(null)
    try {
      await reviewNewsCandidate(item.canonical_url, action, details)
      setItems((previous) => previous.map((candidate) => candidate.canonical_url === item.canonical_url
        ? { ...candidate, status: action === 'publish' ? 'published' : 'dismissed' }
        : candidate))
      setNotice(action === 'publish' ? 'Noticia publicada.' : 'Candidato descartado.')
      setRefresh((previous) => previous + 1)
      return null
    } catch (error) {
      return errorText(error, 'No se pudo guardar la decisión editorial.')
    } finally {
      inFlight.current = false
      setActive(null)
    }
  }

  const visible = status ? items.filter((item) => item.status === status) : items
  const locked = offline || demo !== false || loading || Boolean(loadError) || active !== null

  return (
    <section className="panel news-review" aria-labelledby="news-review-title">
      <div className="news-review__header">
        <h2 className="panel__title" id="news-review-title">Revisión editorial de noticias</h2>
        {demo !== true && (
          <button className="button button--secondary" type="button" onClick={() => setRefresh((previous) => previous + 1)}
            disabled={offline || loading || active !== null}>Actualizar bandeja</button>
        )}
      </div>
      <p className="panel__body">Verifica cada publicación de las fuentes antes de incorporarla a Noticias y al mapa.</p>
      {demo === true && <p className="field__hint" role="status">La revisión editorial está deshabilitada en modo demostración.</p>}
      {offline && <p className="field__hint" role="status">Sin conexión. Vuelve a conectarte para revisar la bandeja.</p>}
      {!offline && loading && <p className="field__hint" role="status">Consultando candidatos de noticias…</p>}
      {loadError && <p className="inline-error" role="alert">{loadError}</p>}
      {notice && <p className="field__hint" role="status">{notice}</p>}
      {demo === false && (!loading || items.length > 0) && (
        <>
          {!offline && !loadError && <NewsFollowUpEditor candidates={items.filter(item => item.status !== 'dismissed')} />}
          <label className="field news-review__filter">
            <span className="field__label">Estado editorial</span>
            <select className="select" value={status} onChange={(event) => setStatus(event.target.value as NewsCandidate['status'] | '')}>
              <option value="pending">Pendientes</option>
              <option value="published">Publicadas</option>
              <option value="dismissed">Descartadas</option>
              <option value="">Todos los estados</option>
            </select>
          </label>
          {!loading && !offline && !loadError && !visible.length && (
            <p className="field__hint" role="status">{status === 'pending' ? 'No hay candidatos pendientes.' : 'No hay candidatos para este filtro.'}</p>
          )}
          <div className="news-review__feed">
            {visible.map((candidate) => (
              <NewsCandidateCard key={candidate.canonical_url} candidate={candidate} locked={locked}
                saving={active === candidate.canonical_url} onReview={(action, details) => review(candidate, action, details)} />
            ))}
          </div>
        </>
      )}
    </section>
  )
}
