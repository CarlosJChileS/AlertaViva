import { useEffect, useState } from 'react'
import { divIcon, type LatLngTuple } from 'leaflet'
import { useMap } from 'react-leaflet'
import { Link, useSearchParams } from 'react-router-dom'
import { manabiAidPoints, manabiAidSourcesReviewedOn } from '@/integrations/official/manabiAid'
import { documentedShelterClosures, nationalShelterCut, nationalShelterReferences, nationalShelterSources, shelterSourceFor } from '@/integrations/official/nationalShelters'
import { OfficialOperationsLinks, useOfficialOperations, type ShelterReportRow } from './OfficialOperationsLinks'
import { SourceMedia } from '@/components/media/SourceMedia'
import { MapPin, Search, TentTree } from 'lucide-react'
import { provinces } from '@/integrations/ecuador'
import { GroupedMapPoint } from './GroupedMapPoints'
import { AidDirections } from './AidDirections'
import { useDeviceLocation } from '@/integrations/useDeviceLocation'
import { distanceFrom, distanceLabel, rankByDistance, type DistanceOrder } from '@/integrations/aidDistance'
import { belongsToMapCity, type MapCity } from '@/integrations/cityMap'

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

const normalizeSearch = (value: string) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()
const mappedShelters = new Map([
  ['Manabí|casa de la mujer', 'manta-casa-mujer'],
  ['Manabí|centro de atencion integral del patronato municipal de manta (geriatrico)', 'manta-geriatrico-urbirrios'],
  ['Manabí|sala de catequesis de la santisima trinidad', 'montecristi-catequesis'],
  ['Manabí|puce', 'puce-bahia'],
  ['Manabí|mercado municipal', 'san-vicente-market'],
  ['Loja|coliseo de la ciudad de alamor', 'puyango-coliseo-alamor'],
  ['Los Ríos|unidad educativa rafael sotomayor gallardo', 'vinces-rafael-sotomayor'],
])
const mappedId = (row: ShelterReportRow) => mappedShelters.get(`${row.province}|${normalizeSearch(row.name).replace(/\.$/, '')}`)
const fallbackActive = nationalShelterReferences.map(([province, place, name]): ShelterReportRow =>
  ({ province, place, name, openedOn: '', source: shelterSourceFor(name) }))
const fallbackClosed = documentedShelterClosures.map(([province, place, name, closedOn]): ShelterReportRow =>
  ({ province, place, name, closedOn, openedOn: '', source: nationalShelterSources.closures }))

function useNationalShelters() {
  const roster = useOfficialOperations().snapshot?.data.shelters?.roster
  const points = manabiAidPoints.map(point => {
    const active = roster?.active.find(row => mappedId(row) === point.id)
    const closed = roster?.closed.find(row => mappedId(row) === point.id)
    if (active && (!closed?.closedOn || active.openedOn > closed.closedOn)) return {
      ...point, closed: false, evacuated: false,
      detail: `El corte del ${roster?.cut} registra ${active.people} personas alojadas. Confirma el cupo y el acceso.`,
      sources: [{ label: 'Último corte nacional de Gestión de Riesgos', url: active.source }, ...point.sources.filter(source => source.url !== active.source)],
    }
    if (closed?.closedOn) return {
      ...point, closed: true, reportedOn: closed.closedOn,
      detail: 'El corte nacional documenta el cierre del alojamiento. Reapertura por confirmar.',
      sources: [{ label: 'Cierre en el informe nacional de Gestión de Riesgos', url: closed.source }, ...point.sources.filter(source => source.url !== closed.source)],
    }
    return point
  })
  return {
    points,
    cut: roster?.cut ?? nationalShelterCut,
    references: roster ? roster.active.filter(row => !mappedId(row)) : fallbackActive,
    closures: roster ? roster.closed.filter(row => !mappedId(row)) : fallbackClosed,
  }
}

function AidPointDetails({ point, inlineMedia = false, showMapLink = false }: { point: AidPoint; inlineMedia?: boolean; showMapLink?: boolean }) {
  const { position } = useDeviceLocation()
  const distance = distanceFrom(position, point)
  const campaignEnded = point.receptionThrough && localCalendar.format(new Date()) > point.receptionThrough
  const reviewedOn = point.reviewedOn ?? manabiAidSourcesReviewedOn
  return (
    <div className="stack">
      <strong>{point.name}</strong>
      <p>{point.kind === 'shelter' ? 'Alojamiento temporal reportado' : 'Centro de acopio para donaciones'}</p>
      {point.closed ? <p><strong>Cierre documentado · reapertura sin confirmar</strong></p>
        : point.evacuated && <p><strong>Evacuación reportada · reapertura sin confirmar</strong></p>}
      <p>{point.location}</p>
      {distance !== undefined && <p className="field__hint">{distanceLabel(distance)}</p>}
      {point.province && <p className="field__hint">{point.province}</p>}
      {showMapLink && <div><Link className="button button--secondary" to={`/mapa?ayuda=${encodeURIComponent(point.id)}`}
        aria-label={`Ver en el mapa: ${point.name}`}>Ver en el mapa</Link></div>}
      {!point.closed && !point.evacuated && !campaignEnded && <AidDirections latitude={point.latitude} longitude={point.longitude} name={point.name} />}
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
      {!point.closed && <p>{point.kind === 'shelter'
        ? 'Confirma con el municipio o Gestión de Riesgos si está abierto y tiene cupo antes de desplazarte.'
        : 'Confirma el horario y los insumos que reciben con la organización.'}</p>}
      <ul>{point.sources.filter(source => !point.media?.some(media => media.url === source.url)).map(source => (
        <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.label}</a></li>
      ))}</ul>
      <SourceMedia links={point.media} inline={inlineMedia} />
    </div>
  )
}

function AidMarker({ point, selected }: { point: AidPoint; selected: boolean }) {
  const map = useMap()
  const { latitude, longitude } = point

  useEffect(() => {
    if (!selected) return
    map.setView([latitude, longitude], 16, { animate: false })
  }, [latitude, longitude, map, selected])

  return (
    <GroupedMapPoint
      autoOpen={selected}
      priority={selected ? 300 : undefined}
      status={point.closed ? 'Cierre documentado' : point.evacuated ? 'Evacuación reportada' : 'Disponibilidad por confirmar'}
      date={point.reportedOn}
      topic={point.kind === 'donation' ? 'supplies' : 'shelters'}
      color={point.kind === 'donation' ? '#047857' : '#1e40af'}
      position={[latitude, longitude]}
      icon={point.closed || point.evacuated ? evacuatedIcon : point.kind === 'donation' ? donationIcon : shelterIcon}
      title={`Punto de ayuda: ${point.name}`}
    >
      <AidPointDetails point={point} />
    </GroupedMapPoint>
  )
}

export function CityAidList({ city, kind }: { city: MapCity; kind?: 'shelter' | 'donation' }) {
  const { points: allPoints, references, closures, cut } = useNationalShelters()
  const points = allPoints.filter(point =>
    belongsToMapCity(city, point.location, point.province ?? 'Manabí') && (!kind || point.kind === kind))
  const match = (row: ShelterReportRow) => row.province === city.province &&
    (normalizeSearch(row.place) === normalizeSearch(city.name) || normalizeSearch(row.place).startsWith(`${normalizeSearch(city.name)} `) ||
      belongsToMapCity(city, row.place, row.province))
  const extraShelters = kind === 'donation' ? [] : [...references, ...closures].filter(match)
  if (!points.length && !extraShelters.length) return <p>No hay refugios o acopios documentados para este filtro.</p>
  return <div>
    <h3 className="panel__title">{kind === 'shelter' ? 'Refugios' : kind === 'donation' ? 'Acopios' : 'Refugios y acopios'}</h3>
    <ul className="map-point-list">
      {points.map(point => <li key={point.id}><details>
        <summary>{point.name}{point.closed ? ' · Cierre reportado' : ''}</summary>
        <AidPointDetails point={point} />
      </details></li>)}
      {extraShelters.map(row => <li key={`${row.place}-${row.name}-${row.closedOn ?? row.openedOn}`}><details>
        <summary>{row.name}{row.closedOn ? ' · Cierre reportado' : ''}</summary>
        <p>{row.place} · {row.closedOn ? `Cierre documentado el ${row.closedOn}` : `Activo al corte del ${cut}. Confirma la dirección y el cupo.`}</p>
        <a href={row.source} target="_blank" rel="noreferrer">Consultar el informe oficial</a>
      </details></li>)}
    </ul>
  </div>
}

type AidArea = { province?: string; near?: LatLngTuple | null; radiusKm?: number }

function inAidArea(point: AidPoint, { province, near, radiusKm }: AidArea) {
  return (!province || (point.province ?? 'Manabí') === province) &&
    (!near || (distanceFrom(near, point) ?? Infinity) <= (radiusKm ?? 15))
}

export function FocusedAidIndex({ summaryOnly = false, kind, city, ...area }: AidArea & {
  summaryOnly?: boolean; kind?: 'shelter' | 'donation'; city?: MapCity
}) {
  const { points } = useNationalShelters()
  const matches = points.filter(point => (!kind || kind === point.kind) && inAidArea(point, area) &&
    (!city || belongsToMapCity(city, point.location, point.province ?? 'Manabí')))
  const nearby = rankByDistance(matches, area.near ?? null, point => point)
  if (!nearby.length) return null
  const shelters = nearby.filter(({ entry }) => entry.kind === 'shelter').length
  const donations = nearby.length - shelters
  if (summaryOnly) return <p className="field__hint">
    <a href="#map-focus-aid">{shelters} refugios y {donations} acopios documentados</a>
  </p>
  return <div className="map-focus__aid" id="map-focus-aid">
    <h3 className="panel__title">{kind === 'shelter' ? 'Refugios de esta zona' : kind === 'donation' ? 'Acopios de esta zona' : 'Refugios y acopios de esta zona'}</h3>
    <ul className="map-point-list">
      {nearby.map(({ entry: point }) => <li key={point.id}><details>
        <summary>{point.name}{point.closed ? ' · Cierre reportado' : ''}</summary>
        <AidPointDetails point={point} />
      </details></li>)}
    </ul>
  </div>
}

export function ManabiAidLayer({ followLink = false, province, kind, city, near, radiusKm }: AidArea & {
  followLink?: boolean; kind?: 'shelter' | 'donation'; city?: MapCity
}) {
  const { points, cut, references: nationalReferences, closures: nationalClosures } = useNationalShelters()
  const [params] = useSearchParams()
  const pointId = followLink && !params.get('incidente') ? params.get('ayuda') : null
  return <>
    {points.filter(point => (!city || belongsToMapCity(city, point.location, point.province ?? 'Manabí')) &&
      (!kind || point.kind === kind) && (inAidArea(point, { province, near, radiusKm }) || point.id === pointId))
      .map(point => <AidMarker key={point.id} point={point} selected={point.id === pointId} />)}
    {followLink && !near && kind !== 'donation' && provinces.filter(area => !province || area.name === province).map(area => {
      const references = nationalReferences.filter(row => row.province === area.name)
      const closures = nationalClosures.filter(row => row.province === area.name)
      if (!references.length && !closures.length) return null
      const title = references.length ? `${area.name} · ${references.length} alojamientos documentados` : `${area.name} · cierres de alojamientos`
      return (
        <GroupedMapPoint key={area.name} position={[area.latitude, area.longitude]} title={title} topic="shelters" color="#1e40af"
          icon={divIcon({
            className: 'shelter-reference-marker',
            html: `<span aria-hidden="true">${references.length ? `+ ${references.length}` : `× ${closures.length}`}</span>`,
            iconSize: [46, 28], iconAnchor: [23, 14], popupAnchor: [0, -15],
          })}>
            <strong>{title}</strong>
            <p>Referencia provincial en {area.city}. Los destinos individuales requieren confirmar su ubicación.</p>
            <p>Corte de Gestión de Riesgos: {cut}. Confirma la apertura y el cupo.</p>
            <ul>{references.map(row => <li key={`${row.place}-${row.name}`}><a href={row.source} target="_blank" rel="noreferrer">{row.name}</a> · {row.place}</li>)}</ul>
            {closures.length > 0 && <>
              <p><strong>Cierres documentados</strong></p>
              <ul>{closures.map(row => <li key={`${row.place}-${row.name}-${row.closedOn}`}><a href={row.source} target="_blank" rel="noreferrer">{row.name}</a> · {row.place} · {row.closedOn}</li>)}</ul>
            </>}
            <Link to={`/ayuda?${new URLSearchParams({ zona: area.name, tipo: 'shelter' })}#puntos-de-ayuda`}>Ver los refugios de {area.name}</Link>
        </GroupedMapPoint>
      )
    })}
  </>
}

export function ManabiAidIndex({ expanded = false, distanceOrder = 'nearest' }: { expanded?: boolean; distanceOrder?: DistanceOrder }) {
  const { points: allPoints, cut, references: nationalReferences, closures: nationalClosures } = useNationalShelters()
  const { position } = useDeviceLocation()
  const [search, setSearch] = useState('')
  const [params, setParams] = useSearchParams()
  const requestedKind = params.get('tipo')
  const kind = requestedKind === 'shelter' || requestedKind === 'donation' ? requestedKind : ''
  const provinceFilter = params.get('zona') ?? params.get('provincia') ?? ''
  const terms = normalizeSearch(search).split(/\s+/).filter(Boolean)
    .map(term => term === 'viveres' ? 'alimentos' : term)
  const points = rankByDistance(allPoints.filter(point => {
    if (kind && point.kind !== kind) return false
    const province = point.province ?? 'Manabí'
    if (provinceFilter && provinceFilter !== province) return false
    const searchable = normalizeSearch([point.name, point.location, province, ...(point.acceptedItems ?? [])].join(' '))
    return terms.every(term => searchable.includes(term))
  }), position, point => point, distanceOrder).map(({ entry }) => entry)
  const matches = ({ province, place, name }: ShelterReportRow) =>
    (!provinceFilter || provinceFilter === province) && terms.every(term => normalizeSearch(`${province} ${place} ${name}`).includes(term))
  const references = kind === 'donation' ? [] : nationalReferences.filter(matches)
  const closures = kind === 'donation' ? [] : nationalClosures.filter(matches)
  const count = points.length + references.length + closures.length

  return (
    <details className="news-index" id="puntos-de-ayuda" open={expanded || undefined}>
      <summary>Refugios y acopios documentados</summary>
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
      {kind !== 'donation' && <OfficialOperationsLinks kind="shelters" />}
      <ul>
        {points.map(point => <li key={point.id}><AidPointDetails point={point} inlineMedia={expanded} showMapLink /></li>)}
        {references.map(({ province, place, name, source, openedOn, people }) => (
          <li key={`${province}-${place}-${name}`}>
            <div className="stack">
              <strong>{name}</strong>
              <p>{province} · {place}</p>
              <p>Activo al corte del {cut}.{openedOn && ` Apertura registrada: ${openedOn}.`}{people !== undefined && ` Personas alojadas: ${people}.`} Confirma el cupo y la dirección exacta antes de salir.</p>
              <div className="button-row">
                <Link to={`/mapa?${new URLSearchParams({ provincia: province })}`}>Ver referencia provincial</Link>
                <a href={source} target="_blank" rel="noreferrer">Informe de Gestión de Riesgos</a>
              </div>
            </div>
          </li>
        ))}
        {closures.map(({ province, place, name, closedOn, source }) => <li key={`${province}-${place}-${name}-${closedOn}`}>
          <strong>{name}</strong>
          <p>{province} · {place}</p>
          <p>Cierre documentado el <time dateTime={closedOn}>{closedOn}</time>. Reapertura por confirmar.</p>
          <a href={source} target="_blank" rel="noreferrer">Ver cierre en el informe oficial</a>
        </li>)}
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
