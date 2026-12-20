import { useEffect, useRef, useState } from 'react'
import { divIcon, type Marker as LeafletMarker } from 'leaflet'
import { Marker, Popup, useMap } from 'react-leaflet'
import { Link, useSearchParams } from 'react-router-dom'
import { manabiAidPoints, manabiAidSourcesReviewedOn } from '@/integrations/official/manabiAid'
import { nationalShelterCut, nationalShelterReferences, nationalShelterSources, shelterSourceFor } from '@/integrations/official/nationalShelters'
import { SourceMedia } from '@/components/media/SourceMedia'
import { MapPin, Search, TentTree } from 'lucide-react'
import { provinces } from '@/integrations/ecuador'
import { AidDirections } from './AidDirections'
import { useDeviceLocation } from '@/integrations/useDeviceLocation'
import { distanceFrom, distanceLabel, rankByDistance, type DistanceOrder } from '@/integrations/aidDistance'

const shelterIcon = divIcon({
  className: '',
  html: '<span class="aid-map-marker" aria-hidden="true">+</span>',
  iconSize: [24, 24],
  iconAnchor: [-8, 24],
  popupAnchor: [17, -24],
})

const donationIcon = divIcon({
  className: '',
  html: '<span class="aid-map-marker aid-map-marker--donation" aria-hidden="true"><svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2 6h12v8H2zM1.5 6 4 2h8l2.5 4M8 2v8" stroke-linejoin="round"/></svg></span>',
  iconSize: [24, 24],
  iconAnchor: [-8, 24],
  popupAnchor: [17, -24],
})

const evacuatedIcon = divIcon({
  className: '',
  html: '<span class="aid-map-marker aid-map-marker--evacuated" aria-hidden="true">!</span>',
  iconSize: [24, 24],
  iconAnchor: [-8, 24],
  popupAnchor: [17, -24],
})

type AidPoint = typeof manabiAidPoints[number]
const dateFormat = new Intl.DateTimeFormat('es-EC', { dateStyle: 'long', timeZone: 'America/Guayaquil' })
const localCalendar = new Intl.DateTimeFormat('sv-SE', { dateStyle: 'short', timeZone: 'America/Guayaquil' })

function AidPointDetails({ point, inlineMedia = false, showMapLink = false }: { point: AidPoint; inlineMedia?: boolean; showMapLink?: boolean }) {
  const { position } = useDeviceLocation()
  const distance = distanceFrom(position, point)
  const campaignEnded = point.receptionThrough && localCalendar.format(new Date()) > point.receptionThrough
  const reviewedOn = point.reviewedOn ?? manabiAidSourcesReviewedOn
  return (
    <div className="stack">
      <strong>{point.name}</strong>
      <p>{point.kind === 'shelter' ? 'Alojamiento temporal reportado' : 'Centro de acopio para donaciones'}</p>
      {point.evacuated && <p><strong>Evacuación reportada · reapertura sin confirmar</strong></p>}
      <p>{point.location}</p>
      {distance !== undefined && <p className="field__hint">{distanceLabel(distance)}</p>}
      {point.province && <p className="field__hint">{point.province}</p>}
      {showMapLink && <div><Link className="button button--secondary" to={`/mapa?ayuda=${encodeURIComponent(point.id)}`}
        aria-label={`Ver en el mapa: ${point.name}`}>Ver en el mapa</Link></div>}
      {!point.evacuated && !campaignEnded && <AidDirections latitude={point.latitude} longitude={point.longitude} name={point.name} />}
      <p>Última fecha documentada <time dateTime={point.reportedOn}>{dateFormat.format(new Date(`${point.reportedOn}T12:00:00-05:00`))}</time>. {point.detail}</p>
      <p className="field__hint">Fuentes revisadas el <time dateTime={reviewedOn}>{dateFormat.format(new Date(`${reviewedOn}T12:00:00-05:00`))}</time>.</p>
      {point.kind === 'donation' && (
        <p><strong>Recepción</strong>{' · '}{campaignEnded ? 'El período anunciado terminó' : point.receptionThrough ? 'Período anunciado en curso, confirma el horario' : 'Vigencia por confirmar'}</p>
      )}
      {point.acceptedItems?.length ? (
        <div>
          <strong>Insumos anunciados en la convocatoria</strong>
          <ul>{point.acceptedItems.map(item => <li key={item}>{item}</li>)}</ul>
        </div>
      ) : null}
      <p>{point.kind === 'shelter'
        ? 'Confirma con el municipio o Gestión de Riesgos si está abierto y tiene cupo antes de desplazarte.'
        : 'Confirma el horario y los insumos que reciben con la organización.'}</p>
      <ul>{point.sources.filter(source => !point.media?.some(media => media.url === source.url)).map(source => (
        <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.label}</a></li>
      ))}</ul>
      <SourceMedia links={point.media} inline={inlineMedia} />
    </div>
  )
}

function AidMarker({ point, selected }: { point: AidPoint; selected: boolean }) {
  const map = useMap()
  const marker = useRef<LeafletMarker>(null)
  const { latitude, longitude } = point

  useEffect(() => {
    if (!selected) return
    map.setView([latitude, longitude], 16, { animate: false })
    marker.current?.openPopup()
  }, [latitude, longitude, map, selected])

  return (
    <Marker
      ref={marker}
      position={[latitude, longitude]}
      icon={point.evacuated ? evacuatedIcon : point.kind === 'donation' ? donationIcon : shelterIcon}
      title={`Punto de ayuda: ${point.name}`}
      alt={`Punto de ayuda: ${point.name}`}
    >
      <Popup maxHeight={220} maxWidth={230}><AidPointDetails point={point} /></Popup>
    </Marker>
  )
}

export function ManabiAidLayer({ followLink = false, province }: { followLink?: boolean; province?: string }) {
  const [params] = useSearchParams()
  const pointId = followLink && !params.get('incidente') ? params.get('ayuda') : null
  return <>
    {manabiAidPoints.filter(point => !province || (point.province ?? 'Manabí') === province || point.id === pointId)
      .map(point => <AidMarker key={point.id} point={point} selected={point.id === pointId} />)}
    {followLink && provinces.filter(area => !province || area.name === province).map(area => {
      const references = nationalShelterReferences.filter(([name]) => name === area.name)
      if (!references.length) return null
      const title = `${area.name} · ${references.length} alojamientos documentados`
      return (
        <Marker key={area.name} position={[area.latitude, area.longitude]} title={title} alt={title}
          icon={divIcon({
            className: 'shelter-reference-marker',
            html: `<span aria-hidden="true">+ ${references.length}</span>`,
            iconSize: [46, 28], iconAnchor: [23, 14], popupAnchor: [0, -15],
          })}>
          <Popup maxWidth={260} maxHeight={220}>
            <strong>{title}</strong>
            <p>Referencia provincial en {area.city}. Los destinos individuales requieren confirmar su ubicación.</p>
            <p>Corte de Gestión de Riesgos: {nationalShelterCut}. Confirma la apertura y el cupo.</p>
            <ul>{references.map(([, canton, name]) => <li key={name}>{name} · {canton}</li>)}</ul>
            <Link to={`/ayuda?${new URLSearchParams({ zona: area.name, tipo: 'shelter' })}#puntos-de-ayuda`}>Ver los refugios de {area.name}</Link>
          </Popup>
        </Marker>
      )
    })}
  </>
}

const normalizeSearch = (value: string) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()

export function ManabiAidIndex({ expanded = false, distanceOrder = 'nearest' }: { expanded?: boolean; distanceOrder?: DistanceOrder }) {
  const { position } = useDeviceLocation()
  const [search, setSearch] = useState('')
  const [params, setParams] = useSearchParams()
  const requestedKind = params.get('tipo')
  const kind = requestedKind === 'shelter' || requestedKind === 'donation' ? requestedKind : ''
  const provinceFilter = params.get('zona') ?? params.get('provincia') ?? ''
  const terms = normalizeSearch(search).split(/\s+/).filter(Boolean)
    .map(term => term === 'viveres' ? 'alimentos' : term)
  const points = rankByDistance(manabiAidPoints.filter(point => {
    if (kind && point.kind !== kind) return false
    const province = point.province ?? 'Manabí'
    if (provinceFilter && provinceFilter !== province) return false
    const searchable = normalizeSearch([point.name, point.location, province, ...(point.acceptedItems ?? [])].join(' '))
    return terms.every(term => searchable.includes(term))
  }), position, point => point, distanceOrder).map(({ entry }) => entry)
  const references = kind === 'donation' ? [] : nationalShelterReferences.filter(([province, canton, name]) =>
    (!provinceFilter || provinceFilter === province) && terms.every(term => normalizeSearch(`${province} ${canton} ${name}`).includes(term)))
  const count = points.length + references.length

  return (
    <details className="news-index" id="puntos-de-ayuda" open={expanded || undefined}>
      <summary>Refugios y acopios documentados ({manabiAidPoints.length + nationalShelterReferences.length})</summary>
      <div className="aid-directory__filters" role="search" aria-label="Directorio de ayuda">
        <label className="field">
          <span className="field__label"><Search size={16} aria-hidden="true" /> Buscar por insumo o lugar</span>
          <input className="input" type="search" value={search} onChange={event => setSearch(event.target.value)}
            placeholder="Colchones, agua, Portoviejo…" />
        </label>
        <label className="field">
          <span className="field__label"><TentTree size={16} aria-hidden="true" /> Tipo de punto</span>
          <select className="select" value={kind} onChange={event => {
            const next = new URLSearchParams(params)
            if (event.target.value) next.set('tipo', event.target.value)
            else next.delete('tipo')
            setParams(next, { replace: true, preventScrollReset: true })
          }}>
            <option value="">Todos los puntos</option>
            <option value="donation">Centros de acopio</option>
            <option value="shelter">Alojamientos temporales</option>
          </select>
        </label>
        <label className="field">
          <span className="field__label"><MapPin size={16} aria-hidden="true" /> Provincia del refugio o acopio</span>
          <select className="select" value={provinceFilter} onChange={event => {
            const next = new URLSearchParams(params)
            if (event.target.value) next.set('zona', event.target.value)
            else if (params.has('provincia')) next.set('zona', '')
            else next.delete('zona')
            setParams(next, { replace: true, preventScrollReset: true })
          }}>
            <option value="">Todas las provincias</option>
            {provinces.map(({ name }) => <option key={name}>{name}</option>)}
          </select>
        </label>
      </div>
      <p className="aid-directory__results field__hint" role="status">
        {count ? `${count} ${count === 1 ? 'punto encontrado' : 'puntos encontrados'}` : 'No encontramos puntos documentados para esta búsqueda.'}
      </p>
      {position && references.length > 0 && <p className="field__hint">Los alojamientos sin ubicación confirmada aparecen después de los puntos con distancia.</p>}
      {expanded && <p className="field__hint"><a href={nationalShelterSources.contacts} target="_blank" rel="noreferrer">Consultar a Gestión de Riesgos por zona</a>{' · '}<a href="https://www.trabajo.gob.ec/derechos-con-dignidad-2026/" target="_blank" rel="noreferrer">Directorio nacional de centros de acopio</a></p>}
      <ul>
        {points.map(point => <li key={point.id}><AidPointDetails point={point} inlineMedia={expanded} showMapLink /></li>)}
        {references.map(([province, canton, name]) => (
          <li key={name}>
            <div className="stack">
              <strong>{name}</strong>
              <p>{province} · {canton}</p>
              <p>Alojamiento registrado como abierto al corte del {nationalShelterCut}. Confirma que siga recibiendo familias, su cupo y su dirección exacta.</p>
              <div className="button-row">
                <Link to={`/mapa?${new URLSearchParams({ provincia: province })}`}>Ver referencia provincial</Link>
                <a href={shelterSourceFor(province)} target="_blank" rel="noreferrer">Informe 153 de Gestión de Riesgos</a>
              </div>
            </div>
          </li>
        ))}
      </ul>
      {expanded && kind !== 'donation' && (!provinceFilter || provinceFilter === 'Manabí') && (
        <aside className="aid-directory__verification" aria-labelledby="refugios-en-revision">
          <h3 id="refugios-en-revision">Refugios de Manta por confirmar</h3>
          <p>Revisión de fuentes públicas del <time dateTime="2026-12-19">19 de diciembre de 2026</time>. La recepción de familias y los insumos que necesita cada iglesia siguen por confirmar.</p>
          <ul>
            <li><strong>Misión Fuente de Salvación</strong> · calle 15 y avenida 16. <a href="https://misionfuentedesalvacion.com/eventos" target="_blank" rel="noreferrer">Dirección publicada por la iglesia</a>.</li>
            <li><strong>Iglesia Bethel Avivamiento del Espíritu Santo</strong> · El Aromo, La Sierrita, vía a la Refinería. <a href="https://www.avivamientodelespirtusanto.com/" target="_blank" rel="noreferrer">Dirección publicada por la iglesia</a>.</li>
            <li><strong>Iglesia La Unión 3</strong> · dirección pendiente de verificación.</li>
          </ul>
          <p>Si buscas alojamiento, confirma el cupo con el Municipio antes de desplazarte. El mapa incluye el <Link to="/mapa?ayuda=manta-geriatrico-urbirrios">Centro Geriátrico de Urbirríos</Link> y la <Link to="/mapa?ayuda=manta-replica">Unidad Educativa Réplica Manta</Link>. <a href="https://www.eluniverso.com/comunidad/ecuador/manta-habilita-un-segundo-albergue-para-damnificados-tras-devastadora-jornada-de-inundaciones-nota/" target="_blank" rel="noreferrer">Reporte de habilitación del 19 de diciembre</a>.</p>
        </aside>
      )}
    </details>
  )
}
