import { CloudRainWind } from 'lucide-react'
import { divIcon } from 'leaflet'
import { Marker, Popup, Tooltip } from 'react-leaflet'
import { SourceStatus } from '@/components/ui/SourceStatus'
import { usePublicSnapshot } from '../usePublicSnapshot'
import { fetchRegionalRainfall, rainfallUrl, stationSource, type Rainfall } from './risk'

const observationDay = new Intl.DateTimeFormat('es-EC', {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
})
const rainAmount = new Intl.NumberFormat('es-EC', { maximumFractionDigits: 2 })
const localDay = new Intl.DateTimeFormat('sv-SE', { dateStyle: 'short', timeZone: 'America/Guayaquil' })
const rainfallIcons = {
  cz4: divIcon({ className: 'cz4-observation cz4-observation--reports', iconSize: [22, 22] }),
  stations: divIcon({ className: 'cz4-observation cz4-observation--stations', iconSize: [22, 22] }),
}

export function useRegionalRainfall() {
  return usePublicSnapshot('regional-rainfall', fetchRegionalRainfall)
}

export function RainfallSummary({ state, province }: { state: ReturnType<typeof useRegionalRainfall>; province?: string }) {
  const { snapshot, status, retry } = state
  const data = snapshot?.data
  const points = data?.points.filter(point => !province || province === point.province) ?? []
  const lastCompleteDay = data ? Date.parse(localDay.format(data.checkedAt)) - 86_400_000 : 0
  const days = Array.from({ length: 7 }, (_, index) => new Date(lastCompleteDay - index * 86_400_000))

  return <section className="panel stack rainfall-board" aria-label="Monitoreo de lluvias CZ4">
    <h2 className="panel__title"><CloudRainWind size={22} aria-hidden="true" /> Lluvia observada</h2>
    <p className="field__hint">Cobertura regional de Manabí y Santo Domingo de los Tsáchilas.</p>
    {data?.kind === 'stations' && <p><strong>Mediciones del INAMHI.</strong> Cada círculo azul en el mapa representa una estación. Abre las lecturas para ver cuánta lluvia se midió y en qué fecha.</p>}
    {data?.kind === 'stations' && data.saved && <p className="field__hint" role="status">Se muestran las últimas mediciones guardadas.</p>}
    {data?.kind === 'cz4' && <p>Los círculos morados agrupan registros de CZ4 de los últimos siete días.</p>}
    {data && <p className="field__hint">{points.length} ubicaciones con datos{province ? ` en ${province}` : ''}.{data.partial ? ' La fuente devolvió datos parciales.' : ''}</p>}
    {points.length > 0 && <details>
      <summary>Ver lecturas por ubicación</summary>
      <ul className="rainfall-board__locations">
        {points.map(point => <li key={point.code}>
          {'millimeters' in point
            ? `${point.canton} (${point.code}) · ${rainAmount.format(point.millimeters)} mm`
            : `${point.province} (${point.code}) · ${point.count} registros`}
          {' · '}{observationDay.format(new Date(point.date))}
          {'millimeters' in point && <details>
            <summary>Últimos 7 días · {point.canton}</summary>
            <dl className="rainfall-board__week">
              {days.map(date => {
                const key = date.toISOString().slice(0, 10)
                const value = (point.history ?? [point]).find(reading => reading.date === key)?.millimeters
                return <div key={key}><dt>{observationDay.format(date)}</dt><dd>{value === undefined ? 'Sin dato' : `${rainAmount.format(value)} mm`}</dd></div>
              })}
            </dl>
          </details>}
        </li>)}
      </ul>
    </details>}
    <SourceStatus status={status} checkedAt={data?.checkedAt} retry={retry} />
    <a className="field__hint" href={data?.kind === 'stations' ? stationSource : rainfallUrl} target="_blank" rel="noreferrer">
      {data?.kind === 'stations' ? 'Visor de estaciones del INAMHI' : 'Fuente Gestión de Riesgos de Ecuador'}
    </a>
    <a className="field__hint" href="https://gpm.nasa.gov/data/visualization" target="_blank" rel="noreferrer">NASA IMERG · estimación satelital de lluvia</a>
    {status === 'error' && <a className="inline-action" href="https://www.gestionderiesgos.gob.ec/sitrep-eventos-de-lluvias-por-alerta-roja/" target="_blank" rel="noreferrer">Consultar los informes nacionales de lluvias</a>}
  </section>
}

export function RainfallStatus() {
  return <RainfallSummary state={useRegionalRainfall()} />
}

export function RainfallLayer({ data, province }: { data: Rainfall; province?: string }) {
  return data.points.filter(point => !province || province === point.province).map(point => {
    const station = 'millimeters' in point
    const title = station ? `${point.canton} · estación ${point.code}` : `${point.province} · registros CZ4`
    const reading = station ? `${rainAmount.format(point.millimeters)} mm de lluvia diaria medida` : `${point.count} registros de lluvia`
    return <Marker key={point.code} position={[point.latitude, point.longitude]} icon={rainfallIcons[data.kind]}
      title={title} zIndexOffset={260}>
      <Tooltip>{title}</Tooltip>
      <Popup>
        <div className="stack">
          <strong>{title}</strong>
          <span>{reading}</span>
          <span>{observationDay.format(new Date(point.date))}</span>
          <a href={station ? stationSource : rainfallUrl} target="_blank" rel="noreferrer">{station ? 'Fuente INAMHI' : 'Fuente CZ4'}</a>
        </div>
      </Popup>
    </Marker>
  })
}
