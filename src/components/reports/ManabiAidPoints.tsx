import { divIcon } from 'leaflet'
import { Marker, Popup } from 'react-leaflet'
import { manabiAidPoints, manabiAidSourcesReviewedOn } from '@/integrations/official/manabiAid'
import { SourceMedia } from '@/components/media/SourceMedia'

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

type AidPoint = typeof manabiAidPoints[number]
const dateFormat = new Intl.DateTimeFormat('es-EC', { dateStyle: 'long', timeZone: 'America/Guayaquil' })
const localCalendar = new Intl.DateTimeFormat('sv-SE', { dateStyle: 'short', timeZone: 'America/Guayaquil' })

function AidPointDetails({ point, inlineMedia = false }: { point: AidPoint; inlineMedia?: boolean }) {
  const campaignEnded = point.receptionThrough && localCalendar.format(new Date()) > point.receptionThrough
  return (
    <div className="stack">
      <strong>{point.name}</strong>
      <p>{point.kind === 'shelter' ? 'Alojamiento temporal reportado' : 'Centro de acopio para donaciones'}</p>
      <p>{point.location}</p>
      <p>Última fecha documentada <time dateTime={point.reportedOn}>{dateFormat.format(new Date(`${point.reportedOn}T12:00:00-05:00`))}</time>. {point.detail}</p>
      <p className="field__hint">Fuentes revisadas el <time dateTime={manabiAidSourcesReviewedOn}>{dateFormat.format(new Date(`${manabiAidSourcesReviewedOn}T12:00:00-05:00`))}</time>.</p>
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

export function ManabiAidLayer() {
  return manabiAidPoints.map(point => (
    <Marker
      key={point.id}
      position={[point.latitude, point.longitude]}
      icon={point.kind === 'donation' ? donationIcon : shelterIcon}
      title={`Punto de ayuda: ${point.name}`}
      alt={`Punto de ayuda: ${point.name}`}
    >
      <Popup maxHeight={220}><AidPointDetails point={point} /></Popup>
    </Marker>
  ))
}

export function ManabiAidIndex({ expanded = false }: { expanded?: boolean }) {
  return (
    <details className="news-index" open={expanded || undefined}>
      <summary>Puntos de ayuda reportados en Manabí ({manabiAidPoints.length})</summary>
      <ul>{manabiAidPoints.map(point => <li key={point.id}><AidPointDetails point={point} inlineMedia={expanded} /></li>)}</ul>
    </details>
  )
}
