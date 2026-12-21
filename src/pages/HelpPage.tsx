import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { Crosshair, HandHeart, MapPin, Newspaper, PackageOpen, Search, TentTree } from 'lucide-react'
import {
  createNeed,
  getProfile,
  getSession,
  listMyOffers,
  listNeeds,
  needCategories,
  offerResources,
  recordDelivery,
  subscribeNeeds,
  type Need,
  type NeedCategory,
  type Offer,
} from '@/lib/alertaviva'
import { categoryLabel } from '@/components/ui/CategoryLabel'
import { StatePanel } from '@/components/ui/StatePanel'
import { LocationPicker } from '@/components/reports/ReportMap'
import { CommunitySupport } from '@/components/reports/CommunitySupport'
import { ManabiAidIndex } from '@/components/reports/ManabiAidPoints'
import { ManabiNewsIndex } from '@/components/reports/ManabiNewsLayer'
import { useAyudaManta } from '@/integrations/official/useAyudaManta'
import { manabiCatalog } from '@/integrations/manabiCatalog'
import { isAidNews } from '@/integrations/news/aidNews'
import { usePublishedNews } from '@/integrations/news/usePublishedNews'
import { provinces, searchText } from '@/integrations/ecuador'
import { useDeviceLocation } from '@/integrations/useDeviceLocation'
import { distanceLabel, rankByDistance, type DistanceOrder } from '@/integrations/aidDistance'
import './help-panel.css'

const documentedNeedsBase = manabiCatalog.filter(isAidNews)
const aidNewsDate = new Intl.DateTimeFormat('es-EC', { dateStyle: 'medium', timeZone: 'America/Guayaquil' })
const publishedDate = (value: string) => new Date(value.length === 10 ? `${value}T00:00:00-05:00` : value)

const needStatusLabels: Record<Need['status'], string> = {
  open: 'Abierta',
  fulfilled: 'Cubierta',
  cancelled: 'Cancelada',
}

function AmountForm({ action, unit, maximum, disabled, onSubmit }: {
  action: string
  unit: string
  maximum: number
  disabled: boolean
  onSubmit: (amount: number) => Promise<boolean>
}) {
  const [amount, setAmount] = useState('')
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (await onSubmit(Number(amount))) setAmount('')
  }
  return (
    <form className="help-amount-form" onSubmit={submit}>
      <label className="field">
        <span className="field__label">Cantidad en {unit}</span>
        <input className="input" type="number" required min={0.01} max={maximum} step={0.01} value={amount}
          disabled={disabled} onChange={(event) => setAmount(event.target.value)} />
      </label>
      <button className="button button--secondary" type="submit" disabled={disabled}>{action}</button>
    </form>
  )
}

export function HelpPage() {
  const { items: mantaUpdates } = useAyudaManta()
  const documentedNeeds = [...documentedNeedsBase, ...mantaUpdates.filter(isAidNews)]
  const { hash } = useLocation()
  const [params] = useSearchParams()
  const { position, locating: findingPosition, locationError, locate, removeLocation } = useDeviceLocation()
  const [distanceOrder, setDistanceOrder] = useState<DistanceOrder>('nearest')
  const zone = provinces.find(({ name }) => name === params.get('zona'))?.name ?? ''
  const publishedNews = usePublishedNews()
  const updates = rankByDistance(
    [...documentedNeeds, ...publishedNews.filter(isAidNews)]
      .filter(item => !zone || (item.province ?? 'Manabí') === zone)
      .sort((left, right) => publishedDate(right.publishedAt).getTime() - publishedDate(left.publishedAt).getTime()),
    position, item => item, distanceOrder,
  ).slice(0, 3)
  useEffect(() => {
    if (['#puntos-de-ayuda', '#ayuda-distribucion', '#apoyo-comunitario', '#solicitudes-de-ayuda', '#noticias-de-ayuda'].includes(hash)) {
      document.getElementById(hash.slice(1))?.scrollIntoView()
    }
  }, [hash])
  const [needs, setNeeds] = useState<Need[]>([])
  const [offers, setOffers] = useState<Offer[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [offline, setOffline] = useState(!navigator.onLine)
  const [userId, setUserId] = useState<string | null>(null)
  const [canModerate, setCanModerate] = useState(false)
  const [busy, setBusy] = useState(false)
  const [acting, setActing] = useState(false)
  const actionInFlight = useRef(false)
  const sequence = useRef(0)

  const [category, setCategory] = useState<NeedCategory>('water')
  const [description, setDescription] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [unit, setUnit] = useState('litros')
  const [latitude, setLatitude] = useState<number | null>(null)
  const [longitude, setLongitude] = useState<number | null>(null)
  const [locating, setLocating] = useState(false)
  const [pickingLocation, setPickingLocation] = useState(false)
  const [city, setCity] = useState('')
  const [region, setRegion] = useState('')
  const [needsProvince, setNeedsProvince] = useState<string>(() => provinces.find(({ name }) => name === params.get('zona'))?.name ?? '')
  const [needsSearch, setNeedsSearch] = useState('')
  const terms = searchText(needsSearch).split(/\s+/).filter(Boolean)
  const visibleNeeds = rankByDistance(needs.filter(need => (!needsProvince || searchText(need.region ?? '') === searchText(needsProvince)) &&
    terms.every(term => searchText([categoryLabel(need.category, 'need'), need.description, need.city, need.region].join(' ')).includes(term))),
  position, need => need, distanceOrder)

  useEffect(() => {
    const syncOnline = () => setOffline(!navigator.onLine)
    window.addEventListener('online', syncOnline)
    window.addEventListener('offline', syncOnline)
    return () => {
      window.removeEventListener('online', syncOnline)
      window.removeEventListener('offline', syncOnline)
    }
  }, [])

  const load = useCallback(async () => {
    const request = ++sequence.current
    try {
      const session = await getSession()
      const [data, visibleOffers, profile] = await Promise.all([
        listNeeds(),
        session ? listMyOffers() : Promise.resolve([]),
        session ? getProfile(session.user.id) : null,
      ])
      if (request !== sequence.current) return
      setUserId(session?.user.id ?? null)
      setCanModerate(profile?.role === 'moderator' || profile?.role === 'admin')
      setNeeds(data)
      setOffers(visibleOffers)
    } catch (err) {
      if (request === sequence.current) setError(err instanceof Error ? err.message : 'No se pudieron cargar las necesidades.')
    } finally {
      if (request === sequence.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
    const unsubscribe = subscribeNeeds(load)
    return () => {
      ++sequence.current
      unsubscribe()
    }
  }, [load])

  function requestLocation() {
    if (!navigator.geolocation) {
      setError('Tu dispositivo no permite geolocalización.')
      return
    }
    setLocating(true)
    setError(null)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(position.coords.latitude)
        setLongitude(position.coords.longitude)
        setLocating(false)
      },
      () => {
        setError('No pudimos obtener tu ubicación. Elige un punto en el mapa o ingresa las coordenadas.')
        setLocating(false)
      },
      { enableHighAccuracy: true, timeout: 12000 },
    )
  }

  async function handleCreateNeed(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!userId || busy) return
    if (offline) {
      setError('Sin conexión: no se puede publicar la necesidad.')
      return
    }
    if (latitude == null || longitude == null) {
      setError('Indica una ubicación para la necesidad.')
      return
    }

    setBusy(true)
    setError(null)
    setSuccess(null)
    try {
      await createNeed({
        category,
        description,
        quantity,
        unit,
        latitude,
        longitude,
        country_code: 'EC',
        city: city || null,
        region: region || null,
      })
      setSuccess('Necesidad publicada. La comunidad podrá ofrecer recursos.')
      setDescription('')
      setQuantity(1)
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo crear la necesidad.')
    } finally {
      setBusy(false)
    }
  }

  async function applyAidAction(operation: () => Promise<Offer>, message: string) {
    if (!userId || !navigator.onLine || actionInFlight.current) return false
    actionInFlight.current = true
    setActing(true)
    setError(null)
    setSuccess(null)
    try {
      await operation()
      setSuccess(message)
      await load()
      return true
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo registrar la acción.')
      return false
    } finally {
      actionInFlight.current = false
      setActing(false)
    }
  }

  return (
    <div className="page help-page">
      <section className="section page-intro help-page__intro">
        <span className="page-intro__icon"><HandHeart size={24} aria-hidden="true" /></span>
        <h1 className="section__title">Ayuda humanitaria</h1>
        <Link to="/prevencion">Consultar la guía de prevención</Link>
        <p className="section__subtitle">
          Encuentra dónde llevar donaciones y qué necesitan las comunidades.
        </p>
        <nav className="help-page__quick" aria-label="Cómo ayudar">
          <Link to="/ayuda?tipo=donation#puntos-de-ayuda"><PackageOpen size={23} aria-hidden="true" /><strong>Dónde donar</strong><span>Busca un acopio por lugar o insumo.</span></Link>
          <a href="#solicitudes-de-ayuda"><HandHeart size={23} aria-hidden="true" /><strong>Quién necesita ayuda</strong><span>Consulta pedidos abiertos por comunidad.</span></a>
          <a href="#noticias-de-ayuda"><Newspaper size={23} aria-hidden="true" /><strong>Noticias de ayuda</strong><span>Revisa entregas y necesidades documentadas.</span></a>
        </nav>
        <div className="button-row">
          <Link className="button button--secondary" to="/mapa?capa=sectores-manta"><MapPin size={17} aria-hidden="true" /> Mapa de ayuda por sector en Manta</Link>
          <Link className="button button--secondary" to={`/voluntariado${zone ? `?provincia=${encodeURIComponent(zone)}` : ''}`}><HandHeart size={17} aria-hidden="true" /> Grupos de voluntariado</Link>
          <Link className="button button--secondary" to="/ayuda?tipo=shelter#puntos-de-ayuda"><TentTree size={17} aria-hidden="true" /> Encontrar refugio</Link>
          <Link className="button button--secondary" to="/reportar?categoria=donation_center"><PackageOpen size={17} aria-hidden="true" /> Proponer un punto de ayuda</Link>
          <Link className="button button--secondary" to="/ayuda?apoyo=services#apoyo-comunitario"><HandHeart size={17} aria-hidden="true" /> Servicios sin costo</Link>
          <a className="button button--secondary" href="#apoyo-comunitario"><HandHeart size={17} aria-hidden="true" /> Apoyo comunitario</a>
        </div>
      </section>

      <section className="section help-page__distribution" aria-labelledby="help-location-title">
        <h2 className="section__title" id="help-location-title">Ayuda cerca de ti o en otra provincia</h2>
        <p className="field__hint">{position
          ? 'Las distancias son en línea recta. Antes de viajar o enviar insumos, confirma la recepción con el centro.'
          : 'Usa tu ubicación para ordenar los centros y solicitudes. También puedes elegir una provincia para ayudar a distancia.'}</p>
        <div className="button-row">
          <button className="button button--primary" type="button" disabled={findingPosition} onClick={() => locate()}>
            <Crosshair size={17} aria-hidden="true" /> {findingPosition ? 'Buscando ubicación…' : position ? 'Actualizar ubicación' : 'Usar mi ubicación para encontrar ayuda'}
          </button>
          {position && <button className="button button--secondary" type="button" onClick={removeLocation}>Quitar mi ubicación</button>}
          <Link className="button button--secondary" to="/mapa?provincia=ecuador">Explorar el mapa de Ecuador</Link>
        </div>
        {locationError && <p role="status" className="field__hint">{locationError}</p>}
        {position && <label className="field">
          <span className="field__label">Ordenar ayuda por distancia</span>
          <select className="select" value={distanceOrder} onChange={event => setDistanceOrder(event.target.value as DistanceOrder)}>
            <option value="nearest">Primero lo más cercano</option>
            <option value="farthest">Primero lo más lejano</option>
          </select>
        </label>}
      </section>

      <section className="section help-page__distribution" aria-labelledby="ayuda-distribucion">
        <div className="help-page__section-heading">
          <h2 className="section__title" id="ayuda-distribucion">Dónde donar o encontrar refugio</h2>
          <p className="field__hint">Busca por provincia, lugar o insumo. Confirma el horario y la recepción con el centro antes de salir.</p>
        </div>
        <div className="help-page__directory">
          <div className="help-page__resource-card help-page__resource-card--centers">
            <ManabiAidIndex expanded distanceOrder={distanceOrder} />
          </div>
          <div className="help-page__resource-card help-page__resource-card--needs">
            <ManabiNewsIndex items={rankByDistance(documentedNeeds.filter(item => !zone || (item.province ?? 'Manabí') === zone), position, item => item, distanceOrder).map(({ entry }) => entry)} heading="Necesidades y accesos afectados documentados" />
          </div>
        </div>
      </section>

      <section className="section help-page__distribution" id="noticias-de-ayuda" aria-labelledby="help-news-title">
        <header className="help-page__news-heading">
          <h2 className="section__title" id="help-news-title">Noticias de ayuda</h2>
          <Link className="button button--secondary" to={`/noticias?${new URLSearchParams({ tema: 'ayuda', ...(zone ? { provincia: zone } : {}) })}`}>Ver todas las noticias de ayuda</Link>
        </header>
        <div className="help-page__updates">
          {updates.map(({ entry: item, distance }) => <article className="help-page__resource-card stack" key={item.id}>
            <p className="field__hint">{item.canton} · <time dateTime={item.publishedAt}>{aidNewsDate.format(publishedDate(item.publishedAt))}</time></p>
            {distance !== undefined && <p className="field__hint">{distanceLabel(distance)}</p>}
            <h3 className="panel__title">{item.title}</h3>
            <p>{item.aidReceived?.[0]?.detail ?? item.needs?.[0] ?? item.summary}</p>
            <div className="button-row">
              <Link to={`/mapa?incidente=${encodeURIComponent(item.id)}`}>Ver en el mapa</Link>
              {item.sources[0] && <a href={item.sources[0].url} target="_blank" rel="noreferrer">Consultar fuente</a>}
            </div>
          </article>)}
        </div>
      </section>

      <CommunitySupport />

      {!loading && !userId ? (
        <StatePanel
          kind="empty"
          title="Inicia sesión para participar"
          description="Puedes ver las necesidades abiertas. Para publicar u ofrecer ayuda, entra con tu cuenta."
          action={
            <Link className="button button--primary" to="/perfil" state={{ returnTo: '/ayuda' }}>
              Ir a Perfil
            </Link>
          }
        />
      ) : null}

      {userId ? (
        <form className="form panel help-page__create" onSubmit={handleCreateNeed}>
          <div className="help-page__section-heading">
            <p className="help-page__eyebrow">Participa</p>
            <h2 className="panel__title">Publicar necesidad</h2>
            <p className="help-page__form-note">Describe lo que hace falta y añade una ubicación aproximada para que la comunidad pueda responder.</p>
          </div>

          <div className="field">
            <label className="field__label" htmlFor="need-category">
              Categoría
            </label>
            <select
              id="need-category"
              className="select"
              value={category}
              onChange={(event) => setCategory(event.target.value as NeedCategory)}
              disabled={busy}
            >
              {needCategories.map((value) => (
                <option key={value} value={value}>
                  {categoryLabel(value, 'need')}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label className="field__label" htmlFor="need-description">
              Descripción
            </label>
            <textarea
              id="need-description"
              className="textarea"
              required
              minLength={10}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              disabled={busy}
            />
          </div>

          <div className="button-row">
            <div className="field" style={{ flex: 1 }}>
              <label className="field__label" htmlFor="need-quantity">
                Cantidad
              </label>
              <input
                id="need-quantity"
                className="input"
                type="number"
                min={0.01}
                max={1000000}
                step={0.01}
                required
                value={quantity}
                onChange={(event) => setQuantity(Number(event.target.value))}
                disabled={busy}
              />
            </div>
            <div className="field" style={{ flex: 1 }}>
              <label className="field__label" htmlFor="need-unit">
                Unidad
              </label>
              <input
                id="need-unit"
                className="input"
                required
                value={unit}
                onChange={(event) => setUnit(event.target.value)}
                disabled={busy}
              />
            </div>
          </div>

          <div className="button-row">
            <div className="field" style={{ flex: 1 }}>
              <label className="field__label" htmlFor="need-city">
                Ciudad
              </label>
              <input
                id="need-city"
                className="input"
                value={city}
                onChange={(event) => setCity(event.target.value)}
                disabled={busy}
              />
            </div>
            <div className="field" style={{ flex: 1 }}>
              <label className="field__label" htmlFor="need-region">
                Provincia
              </label>
              <select
                id="need-region"
                className="select"
                value={region}
                onChange={(event) => setRegion(event.target.value)}
                disabled={busy}
              >
                <option value="">Selecciona una provincia</option>
                {provinces.map(({ name }) => <option key={name}>{name}</option>)}
              </select>
            </div>
          </div>

          <div className="field">
            <span className="field__label">Ubicación</span>
            <div className="button-row">
              <button type="button" className="button button--secondary" onClick={requestLocation} disabled={busy || locating}>
                {locating ? 'Obteniendo…' : 'Usar mi ubicación'}
              </button>
              <button type="button" className="button button--secondary" disabled={busy} aria-expanded={pickingLocation}
                aria-controls="need-location-map" onClick={() => setPickingLocation((open) => !open)}>
                {pickingLocation ? 'Ocultar mapa' : 'Elegir en el mapa'}
              </button>
            </div>
            <div id="need-location-map" hidden={!pickingLocation}>
              {pickingLocation && (
                <>
                  <p className="field__hint">Toca el mapa para elegir una ubicación aproximada.</p>
                  <LocationPicker latitude={latitude} longitude={longitude} disabled={busy} onPick={(lat, lng) => {
                    setLatitude(lat)
                    setLongitude(lng)
                    setError(null)
                  }} />
                </>
              )}
            </div>
            <div className="button-row">
              <div className="field" style={{ flex: 1 }}>
                <label className="field__label" htmlFor="need-lat">
                  Latitud
                </label>
                <input
                  id="need-lat"
                  className="input"
                  type="number"
                  step="any"
                  min={-90}
                  max={90}
                  required
                  value={latitude ?? ''}
                  onChange={(event) =>
                    setLatitude(event.target.value === '' ? null : Number(event.target.value))
                  }
                  disabled={busy}
                />
              </div>
              <div className="field" style={{ flex: 1 }}>
                <label className="field__label" htmlFor="need-lng">
                  Longitud
                </label>
                <input
                  id="need-lng"
                  className="input"
                  type="number"
                  step="any"
                  min={-180}
                  max={180}
                  required
                  value={longitude ?? ''}
                  onChange={(event) =>
                    setLongitude(event.target.value === '' ? null : Number(event.target.value))
                  }
                  disabled={busy}
                />
              </div>
            </div>
          </div>

          <button className="button button--primary" type="submit" disabled={busy || offline}>
            {busy ? 'Publicando…' : 'Publicar necesidad'}
          </button>
        </form>
      ) : null}

      <section className="section help-page__requests" aria-labelledby="needs-list-title">
        <div className="help-page__section-heading">
          <p className="help-page__eyebrow">Ofertas y entregas</p>
          <h2 id="needs-list-title" className="section__title">
            Solicitudes de la comunidad
          </h2>
          <p className="field__hint">Consulta el avance de cada pedido y registra ofertas o entregas desde la solicitud correspondiente.</p>
        </div>

        {offline && needs.length === 0 ? (
          <StatePanel
            kind="offline"
            title="Sin conexión"
            description="No podemos cargar las necesidades humanitarias ahora."
          />
        ) : null}

        {loading && needs.length === 0 ? (
          <StatePanel
            kind="loading"
            title="Cargando necesidades"
            description="Consultando pedidos de ayuda comunitarios…"
          />
        ) : null}

        {error && needs.length === 0 ? (
          <StatePanel kind="error" title="Error al cargar" description={error} />
        ) : null}

        {!loading && !error && needs.length === 0 ? (
          <StatePanel
            kind="empty"
            title="No hay necesidades publicadas"
            description="Cuando alguien publique un pedido, lo verás en esta lista."
          />
        ) : null}

        <div className="map-toolbar" id="solicitudes-de-ayuda" role="search" aria-label="Buscar solicitudes de ayuda">
          <label className="field">
            <span className="field__label"><Search size={17} aria-hidden="true" /> Buscar insumo o comunidad</span>
            <input className="input" type="search" value={needsSearch} onChange={event => setNeedsSearch(event.target.value)} placeholder="Agua, ropa o comunidad" />
          </label>
          <label className="field">
            <span className="field__label"><MapPin size={17} aria-hidden="true" /> Provincia de la solicitud</span>
            <select className="select" value={needsProvince} onChange={event => setNeedsProvince(event.target.value)}>
              <option value="">Todas las provincias</option>
              {provinces.map(({ name }) => <option key={name}>{name}</option>)}
            </select>
          </label>
        </div>
        {(needsProvince || needsSearch) && <p role="status">{visibleNeeds.length} solicitudes coinciden con la búsqueda.</p>}
        <div className="stack" role="list">
          {visibleNeeds.map(({ entry: need, distance }) => {
            const remaining = Math.max(0, Number((need.quantity - need.committed_quantity).toFixed(2)))
            const ownRequest = need.user_id === userId
            const requestOffers = offers.filter((offer) => offer.request_id === need.id)
            const ownOffer = requestOffers.some((offer) => offer.user_id === userId)
            return (
              <article key={need.id} className="report-card" role="listitem">
                <div className="report-card__meta">
                  <strong>{categoryLabel(need.category, 'need')}</strong>
                  <span>{needStatusLabels[need.status]}</span>
                  {need.is_demo && <span className="demo-badge">Demostración</span>}
                </div>
                <p className="report-card__description">{need.description}</p>
                <div className="report-card__footer">
                  <span>
                    {need.quantity} {need.unit} solicitados
                  </span>
                  <span>{[need.city, need.region].filter(Boolean).join(', ') || 'Ecuador'}</span>
                </div>
                {distance !== undefined && <p className="field__hint">{distanceLabel(distance)}</p>}
                {need.status === 'open' && need.delivered_quantity < need.quantity && Number.isFinite(need.latitude) && Number.isFinite(need.longitude) &&
                  <Link to={`/mapa?red=${encodeURIComponent(`ayuda-${need.id}`)}&incidente=${encodeURIComponent(`ayuda-${need.id}`)}`}>Ver solicitud y puntos de ayuda en el mapa</Link>}
                <div className="help-progress">
                  <label>Comprometidos <strong>{need.committed_quantity} de {need.quantity}</strong>
                    <progress max={need.quantity} value={need.committed_quantity} aria-label="Cantidad comprometida" />
                  </label>
                  <label>Entregados <strong>{need.delivered_quantity} de {need.quantity}</strong>
                    <progress max={need.quantity} value={need.delivered_quantity} aria-label="Cantidad entregada" />
                  </label>
                </div>
                {userId && !ownRequest && !ownOffer && need.status === 'open' && remaining > 0 && (
                  <details>
                    <summary>Ofrecer recursos (quedan {remaining})</summary>
                    <AmountForm action="Registrar oferta" unit={need.unit} maximum={remaining} disabled={acting || offline}
                      onSubmit={(amount) => applyAidAction(() => offerResources(need.id, amount), 'Oferta registrada. Gracias por apoyar.')} />
                  </details>
                )}
                {!userId && need.status === 'open' && remaining > 0 &&
                  <Link to="/perfil" state={{ returnTo: '/ayuda' }}>Inicia sesión para ofrecer ayuda</Link>}
                {requestOffers.length > 0 && (
                  <details>
                    <summary>{ownRequest || canModerate ? 'Ver ofertas y entregas' : 'Ver mi oferta'}</summary>
                    <ul className="offer-list">
                      {requestOffers.map((offer) => {
                        const undelivered = Number((offer.quantity - offer.delivered_quantity).toFixed(2))
                        return (
                          <li key={offer.id}>
                            <p>{offer.user_id === userId ? 'Tu oferta' : 'Oferta comunitaria'} · {offer.quantity} {need.unit} · {offer.delivered_quantity} entregados</p>
                            {(ownRequest || canModerate) && undelivered > 0 && need.status === 'open' && (
                              <AmountForm action="Registrar entrega" unit={need.unit} maximum={undelivered} disabled={acting || offline}
                                onSubmit={(amount) => applyAidAction(() => recordDelivery(offer.id, amount), 'Entrega registrada correctamente.')} />
                            )}
                          </li>
                        )
                      })}
                    </ul>
                  </details>
                )}
              </article>
            )
          })}
        </div>
      </section>

      {error && needs.length > 0 ? (
        <StatePanel kind="error" title="Atención" description={error} />
      ) : null}
      {success ? (
        <StatePanel kind="success" title="Acción registrada" description={success} />
      ) : null}
    </div>
  )
}
