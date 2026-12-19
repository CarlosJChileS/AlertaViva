import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import {
  createReport,
  getSession,
  isAidPoint,
  reportCategories,
  reportSeverities,
  uploadReportImage,
  type ReportCategory,
  type ReportSeverity,
} from '@/lib/alertaviva'
import { categoryLabel } from '@/components/ui/CategoryLabel'
import { StatePanel } from '@/components/ui/StatePanel'
import { LocationPicker } from '@/components/reports/ReportMap'
import { provinces } from '@/integrations/ecuador'

const severityLabels: Record<ReportSeverity, string> = {
  low: 'Baja',
  medium: 'Media',
  high: 'Alta',
  critical: 'Crítica',
}

export function ReportPage() {
  const [params] = useSearchParams()
  const [signedIn, setSignedIn] = useState<boolean | null>(null)
  const [offline, setOffline] = useState(!navigator.onLine)
  const [category, setCategory] = useState<ReportCategory>(() => reportCategories.find(value => value === params.get('categoria')) ?? 'flood')
  const [severity, setSeverity] = useState<ReportSeverity>('medium')
  const [description, setDescription] = useState('')
  const [region, setRegion] = useState<string>(() => provinces.find(({ name }) => name === params.get('provincia'))?.name ?? '')
  const [city, setCity] = useState('')
  const [latitude, setLatitude] = useState<number | null>(null)
  const [longitude, setLongitude] = useState<number | null>(null)
  const [photo, setPhoto] = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const photoInput = useRef<HTMLInputElement>(null)
  const [locating, setLocating] = useState(false)
  const [pickingLocation, setPickingLocation] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  useEffect(() => {
    const url = photo && ['image/jpeg', 'image/png', 'image/webp'].includes(photo.type) && photo.size <= 15 * 1024 * 1024
      ? URL.createObjectURL(photo) : null
    setPhotoPreview(url)
    return () => { if (url) URL.revokeObjectURL(url) }
  }, [photo])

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
    void getSession()
      .then((session) => {
        if (!cancelled) setSignedIn(Boolean(session))
      })
      .catch(() => {
        if (!cancelled) setSignedIn(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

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

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!signedIn) return
    if (offline) {
      setError('Estás sin conexión. Conéctate para publicar el reporte.')
      return
    }
    if (latitude == null || longitude == null) {
      setError('Necesitamos una ubicación válida para el reporte.')
      return
    }

    setBusy(true)
    setError(null)
    setSuccess(null)

    try {
      const reportId = await createReport({
        category,
        description,
        severity,
        latitude,
        longitude,
        country_code: 'EC',
        region: region || null,
        city: city || null,
      })

      if (photo) {
        try {
          await uploadReportImage(reportId, photo)
          setSuccess('Reporte publicado con evidencia fotográfica.')
        } catch (uploadError) {
          setSuccess('Reporte publicado, pero la foto no se pudo adjuntar.')
          setError(uploadError instanceof Error ? uploadError.message : 'Error al subir la foto.')
        }
      } else {
        setSuccess('Reporte publicado correctamente. Gracias por alertar a tu comunidad.')
      }
      if (isAidPoint(category)) setSuccess('Propuesta recibida. Aparecerá en el mapa después de la verificación.')

      setDescription('')
      setPhoto(null)
      if (photoInput.current) photoInput.current.value = ''
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo publicar el reporte.')
    } finally {
      setBusy(false)
    }
  }

  if (signedIn === null) {
    return (
      <StatePanel
        kind="loading"
        title="Comprobando sesión"
        description="Verificando si puedes publicar alertas…"
      />
    )
  }

  if (!signedIn) {
    return (
      <div className="page">
        <section className="section page-intro">
          <span className="page-intro__icon"><ShieldAlert size={24} aria-hidden="true" /></span>
          <h1 className="section__title">Reportar una alerta</h1>
          <StatePanel
            kind="empty"
            title="Se requiere iniciar sesión"
            description="Las acciones ciudadanas necesitan una cuenta para proteger la calidad de los reportes."
            action={
              <Link className="button button--primary" to="/perfil" state={{ returnTo: params.size ? `/reportar?${params}` : '/reportar' }}>
                Ir a Perfil
              </Link>
            }
          />
        </section>
      </div>
    )
  }

  return (
    <div className="page">
      <section className="section page-intro">
        <span className="page-intro__icon"><ShieldAlert size={24} aria-hidden="true" /></span>
        <h1 className="section__title">Reportar una alerta</h1>
        <p className="section__subtitle">
          Describe con claridad lo que ocurre. La ubicación ayuda a priorizar la respuesta.
        </p>
      </section>

      {offline ? (
        <StatePanel
          kind="offline"
          title="Sin conexión"
          description="Puedes preparar el formulario, pero necesitas red para publicarlo."
        />
      ) : null}

      <form className="form panel" onSubmit={handleSubmit}>
        <div className="field">
          <label className="field__label" htmlFor="report-category">
            Categoría
          </label>
          <select
            id="report-category"
            className="select"
            value={category}
            onChange={(event) => setCategory(event.target.value as ReportCategory)}
            disabled={busy}
          >
            {reportCategories.map((value) => (
              <option key={value} value={value}>
                {categoryLabel(value)}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label className="field__label" htmlFor="report-severity">
            Gravedad
          </label>
          <select
            id="report-severity"
            className="select"
            value={severity}
            onChange={(event) => setSeverity(event.target.value as ReportSeverity)}
            disabled={busy}
          >
            {reportSeverities.map((value) => (
              <option key={value} value={value}>
                {severityLabels[value]}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label className="field__label" htmlFor="report-description">
            Descripción
          </label>
          <textarea
            id="report-description"
            className="textarea"
            required
            minLength={12}
            maxLength={800}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            disabled={busy}
            placeholder={isAidPoint(category) ? 'Nombre del lugar, dirección pública, horarios, insumos que recibe o servicio que ofrece y enlace oficial si existe.' : 'Ej.: El río se desbordó en la avenida principal y el agua llega a las veredas.'}
          />
        </div>

        <div className="field">
          <label className="field__label" htmlFor="report-city">
            Ciudad o parroquia
          </label>
          <input
            id="report-city"
            className="input"
            value={city}
            onChange={(event) => setCity(event.target.value)}
            disabled={busy}
          />
        </div>

        <div className="field">
          <label className="field__label" htmlFor="report-region">
            Provincia / región
          </label>
          <select
            id="report-region"
            className="select"
            value={region}
            onChange={(event) => setRegion(event.target.value)}
            disabled={busy}
          >
            <option value="">Selecciona una provincia</option>
            {provinces.map(({ name }) => <option key={name}>{name}</option>)}
          </select>
        </div>

        <div className="field">
          <span className="field__label" id="report-location-label">
            Ubicación
          </span>
          <div className="button-row">
            <button
              type="button"
              className="button button--secondary"
              onClick={requestLocation}
              disabled={busy || locating}
              aria-describedby="report-location-label"
            >
              {locating ? 'Obteniendo…' : 'Usar mi ubicación'}
            </button>
            <button
              type="button"
              className="button button--secondary"
              aria-expanded={pickingLocation}
              aria-controls="report-location-map"
              onClick={() => setPickingLocation((open) => !open)}
              disabled={busy}
            >
              {pickingLocation ? 'Ocultar mapa' : 'Elegir en el mapa'}
            </button>
          </div>
          <div id="report-location-map" hidden={!pickingLocation}>
            {pickingLocation && (
              <>
                <p className="field__hint">Toca el mapa para seleccionar. También puedes ingresar las coordenadas abajo.</p>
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
              <label className="field__label" htmlFor="report-lat">
                Latitud
              </label>
              <input
                id="report-lat"
                className="input"
                type="number"
                step="any"
                min={-90}
                max={90}
                value={latitude ?? ''}
                onChange={(event) =>
                  setLatitude(event.target.value === '' ? null : Number(event.target.value))
                }
                disabled={busy}
                required
              />
            </div>
            <div className="field" style={{ flex: 1 }}>
              <label className="field__label" htmlFor="report-lng">
                Longitud
              </label>
              <input
                id="report-lng"
                className="input"
                type="number"
                step="any"
                min={-180}
                max={180}
                value={longitude ?? ''}
                onChange={(event) =>
                  setLongitude(event.target.value === '' ? null : Number(event.target.value))
                }
                disabled={busy}
                required
              />
            </div>
          </div>
          <p className="field__hint">
            Las coordenadas se redondean al publicar para proteger la privacidad.
          </p>
        </div>

        <div className="field">
          <label className="field__label" htmlFor="report-photo">
            Foto (opcional)
          </label>
          <input
            id="report-photo"
            ref={photoInput}
            className="input"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => setPhoto(event.target.files?.[0] ?? null)}
            disabled={busy}
          />
          <p className="field__hint">JPEG, PNG o WebP hasta 15 MB. Se comprime antes de subir.</p>
          {photoPreview && <>
            <img className="report-photo-preview" src={photoPreview} alt="Vista previa de la foto seleccionada" />
            <button className="button button--secondary" type="button" disabled={busy} onClick={() => {
              if (photoInput.current) photoInput.current.value = ''
              setPhoto(null)
            }}>Quitar foto</button>
          </>}
        </div>

        <button className="button button--primary" type="submit" disabled={busy || offline}>
          {busy ? 'Publicando…' : 'Publicar reporte'}
        </button>
      </form>

      {error ? (
        <StatePanel kind="error" title="No se pudo completar" description={error} />
      ) : null}
      {success ? (
        <StatePanel kind="success" title="Reporte enviado" description={success} />
      ) : null}
    </div>
  )
}
