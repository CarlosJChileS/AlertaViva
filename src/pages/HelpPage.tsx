import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  createNeed,
  getSession,
  listNeeds,
  needCategories,
  offerResources,
  subscribeNeeds,
  type Need,
  type NeedCategory,
} from '@/lib/alertaviva'
import { categoryLabel } from '@/components/ui/CategoryLabel'
import { StatePanel } from '@/components/ui/StatePanel'

const needStatusLabels: Record<Need['status'], string> = {
  open: 'Abierta',
  fulfilled: 'Cubierta',
  cancelled: 'Cancelada',
}

export function HelpPage() {
  const [needs, setNeeds] = useState<Need[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [offline, setOffline] = useState(!navigator.onLine)
  const [signedIn, setSignedIn] = useState(false)
  const [busy, setBusy] = useState(false)
  const [offeringId, setOfferingId] = useState<string | null>(null)

  const [category, setCategory] = useState<NeedCategory>('water')
  const [description, setDescription] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [unit, setUnit] = useState('litros')
  const [latitude, setLatitude] = useState<number | null>(null)
  const [longitude, setLongitude] = useState<number | null>(null)
  const [city, setCity] = useState('')
  const [region, setRegion] = useState('')

  useEffect(() => {
    const syncOnline = () => setOffline(!navigator.onLine)
    window.addEventListener('online', syncOnline)
    window.addEventListener('offline', syncOnline)
    return () => {
      window.removeEventListener('online', syncOnline)
      window.removeEventListener('offline', syncOnline)
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const session = await getSession()
        if (!cancelled) setSignedIn(Boolean(session))
        const data = await listNeeds()
        if (!cancelled) setNeeds(data)
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'No se pudieron cargar las necesidades.')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    const unsubscribe = subscribeNeeds(() => {
      void load()
    })

    return () => {
      cancelled = true
      unsubscribe()
    }
  }, [])

  function requestLocation() {
    if (!navigator.geolocation) {
      setError('Tu dispositivo no permite geolocalización.')
      return
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(position.coords.latitude)
        setLongitude(position.coords.longitude)
      },
      () => {
        setError('No pudimos obtener tu ubicación.')
      },
      { enableHighAccuracy: true, timeout: 12000 },
    )
  }

  async function handleCreateNeed(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!signedIn) return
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
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo crear la necesidad.')
    } finally {
      setBusy(false)
    }
  }

  async function handleOffer(needId: string) {
    if (!signedIn) return
    const raw = window.prompt('¿Qué cantidad puedes ofrecer?', '1')
    if (raw == null) return
    const amount = Number(raw)
    if (!Number.isFinite(amount) || amount <= 0) {
      setError('Ingresa una cantidad válida.')
      return
    }

    setOfferingId(needId)
    setError(null)
    setSuccess(null)
    try {
      await offerResources(needId, amount)
      setSuccess('Oferta registrada. Gracias por apoyar.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo registrar la oferta.')
    } finally {
      setOfferingId(null)
    }
  }

  return (
    <div className="page">
      <section className="section">
        <h1 className="section__title">Ayuda humanitaria</h1>
        <p className="section__subtitle">
          Publica necesidades urgentes u ofrece recursos a quienes ya reportaron un pedido.
        </p>
      </section>

      {!signedIn ? (
        <StatePanel
          kind="empty"
          title="Inicia sesión para participar"
          description="Puedes ver las necesidades abiertas. Para publicar u ofrecer ayuda, entra con tu cuenta."
          action={
            <Link className="button button--primary" to="/perfil">
              Ir a Perfil
            </Link>
          }
        />
      ) : null}

      {signedIn ? (
        <form className="form panel" onSubmit={handleCreateNeed}>
          <h2 className="panel__title">Publicar necesidad</h2>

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
                min={1}
                step={1}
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
              <input
                id="need-region"
                className="input"
                value={region}
                onChange={(event) => setRegion(event.target.value)}
                disabled={busy}
              />
            </div>
          </div>

          <div className="field">
            <span className="field__label">Ubicación</span>
            <div className="button-row">
              <button type="button" className="button button--secondary" onClick={requestLocation} disabled={busy}>
                Usar mi ubicación
              </button>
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
                  step="0.01"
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
                  step="0.01"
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

      <section className="section" aria-labelledby="needs-list-title">
        <h2 id="needs-list-title" className="section__title">
          Necesidades abiertas
        </h2>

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

        <div className="stack" role="list">
          {needs.map((need) => {
            const remaining = Math.max(0, need.quantity - need.committed_quantity)
            return (
              <article key={need.id} className="report-card" role="listitem">
                <div className="report-card__meta">
                  <strong>{categoryLabel(need.category, 'need')}</strong>
                  <span>{needStatusLabels[need.status]}</span>
                </div>
                <p className="report-card__description">{need.description}</p>
                <div className="report-card__footer">
                  <span>
                    {need.quantity} {need.unit} · comprometido {need.committed_quantity} · entregado{' '}
                    {need.delivered_quantity}
                  </span>
                  <span>{[need.city, need.region].filter(Boolean).join(', ') || 'Ecuador'}</span>
                </div>
                {signedIn && need.status === 'open' && remaining > 0 ? (
                  <button
                    type="button"
                    className="button button--secondary"
                    disabled={offeringId === need.id || offline}
                    onClick={() => void handleOffer(need.id)}
                  >
                    {offeringId === need.id ? 'Registrando…' : `Ofrecer recursos (quedan ${remaining})`}
                  </button>
                ) : null}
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
