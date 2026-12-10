import { divIcon } from 'leaflet'
import { Marker, Popup } from 'react-leaflet'
import { manabiAidPoints } from '@/integrations/official/manabiAid'

const icon = divIcon({
  className: '',
  html: '<span class="aid-map-marker" aria-hidden="true">+</span>',
  iconSize: [24, 24],
  iconAnchor: [-8, 24],
  popupAnchor: [17, -24],
})

type AidPoint = typeof manabiAidPoints[number]
const dateFormat = new Intl.DateTimeFormat('es-EC', { dateStyle: 'long', timeZone: 'America/Guayaquil' })

function AidPointDetails({ point }: { point: AidPoint }) {
  return (
    <div className="stack">
      <strong>{point.name}</strong>
      <p>{point.kind === 'shelter' ? 'Alojamiento temporal reportado' : 'Centro de acopio para donaciones'}</p>
      <p>{point.location}</p>
      <p>Reportado el <time dateTime={point.reportedOn}>{dateFormat.format(new Date(`${point.reportedOn}T12:00:00-05:00`))}</time>. {point.detail}</p>
      {point.acceptedItems?.length ? (
        <div>
          <strong>Insumos anunciados en la convocatoria</strong>
          <ul>{point.acceptedItems.map(item => <li key={item}>{item}</li>)}</ul>
        </div>
      ) : null}
      <p>{point.kind === 'shelter'
        ? 'Confirma con el municipio o Gestión de Riesgos si está abierto y tiene cupo antes de desplazarte.'
        : 'Confirma el horario y los insumos que reciben con la organización.'}</p>
      <ul>{point.sources.map(source => (
        <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.label}</a></li>
      ))}</ul>
    </div>
  )
}

export function ManabiAidLayer() {
  return manabiAidPoints.map(point => (
    <Marker
      key={point.id}
      position={[point.latitude, point.longitude]}
      icon={icon}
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
      <ul>{manabiAidPoints.map(point => <li key={point.id}><AidPointDetails point={point} /></li>)}</ul>
    </details>
  )
}
