import { useEffect, useId, useState } from 'react'
import { ExternalLink, Siren } from 'lucide-react'
import { SourceStatus } from '@/components/ui/SourceStatus'
import { alertFeed, loadAlerts, type OfficialAlert } from './alerts'
import { Polygon, Popup } from 'react-leaflet'
import { usePublicSnapshot } from '../usePublicSnapshot'

const formatter = new Intl.DateTimeFormat('es-EC', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'America/Guayaquil',
})
const severity: Record<string, string> = {
  Extreme: 'Extrema',
  Severe: 'Severa',
  Moderate: 'Moderada',
  Minor: 'Menor',
}

export function useOfficialAlerts() {
  const { snapshot, status, retry } = usePublicSnapshot('inamhi-cap', loadAlerts, 5 * 60_000)
  const result = snapshot?.data
  const [now, setNow] = useState(Date.now)

  useEffect(() => {
    const updateTime = () => setNow(Date.now())
    const interval = window.setInterval(updateTime, 30_000)
    document.addEventListener('visibilitychange', updateTime)
    return () => {
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', updateTime)
    }
  }, [])

  const alerts = result?.alerts.filter(alert => Date.parse(alert.expires) > now) ?? []

  return { alerts, now, incomplete: result?.incomplete, snapshot, status, retry }
}

function startsInFuture(alert: OfficialAlert, now: number) {
  return Date.parse(alert.starts ?? alert.issued) > now
}

export function OfficialAlerts({ data }: { data: ReturnType<typeof useOfficialAlerts> }) {
  const { alerts, now, incomplete, snapshot, status, retry } = data
  const heading = useId()
  return (
    <section className="panel stack" aria-labelledby={heading}>
      <h2 id={heading} className="panel__title"><Siren aria-hidden="true" size={22} /> Alertas meteorológicas de INAMHI</h2>
      {incomplete ? <p role="status">Algunos documentos del canal no pudieron consultarse.</p> : null}
      {snapshot && !incomplete && !alerts.length && status === 'ready' ? <p>El canal no muestra avisos vigentes ni programados en su última consulta.</p> : null}
      {alerts.map(alert => (
        <article className="official-alert-card stack" key={alert.id}>
          <h3 className="panel__title">{alert.headline}</h3>
          <p className="official-alert-card__area"><strong>{startsInFuture(alert, now) ? 'Programada' : 'Vigente'} · {severity[alert.severity] ?? 'Severidad sin especificar'}</strong>{alert.area ? ` · ${alert.area}` : ''}</p>
          {alert.description && <details><summary>Ver zonas y descripción</summary><p>{alert.description}</p></details>}
          {alert.instruction ? <details><summary>Recomendaciones de INAMHI</summary><p style={{ whiteSpace: 'pre-line' }}>{alert.instruction}</p></details> : null}
          <p className="field__hint">Desde {formatter.format(new Date(alert.starts ?? alert.issued))}. Hasta {formatter.format(new Date(alert.expires))}.</p>
          <a className="inline-action" href={alert.source} target="_blank" rel="noreferrer">Ver aviso oficial <ExternalLink aria-hidden="true" size={14} /></a>
        </article>
      ))}
      <SourceStatus status={status} checkedAt={snapshot?.checkedAt} retry={retry} />
      <a className="field__hint" href={alertFeed} target="_blank" rel="noreferrer">Fuente INAMHI, canal CAP</a>
    </section>
  )
}

const areaColor: Record<string, string> = {
  Extreme: '#991b1b', Severe: '#b45309', Moderate: '#854d0e', Minor: '#475569',
}

export function OfficialAlertAreas({ alerts, now }: { alerts: OfficialAlert[]; now: number }) {
  return alerts.map(alert => alert.polygons?.map((polygon, index) => {
    const planned = startsInFuture(alert, now)
    const color = areaColor[alert.severity] ?? '#475569'
    return <Polygon key={`${alert.id}-${index}`} positions={polygon} className="official-alert-area" pathOptions={{
      color, weight: 2,
      fillColor: color, fillOpacity: .07, dashArray: planned ? '6 5' : undefined,
    }}>
      <Popup maxWidth={240}>
        <strong>{alert.headline}</strong>
        <p>{planned ? 'Programada' : 'Vigente'} · {severity[alert.severity] ?? 'Severidad sin especificar'}</p>
        <p>{alert.area}</p>
        <p>Desde {formatter.format(new Date(alert.starts ?? alert.issued))}. Hasta {formatter.format(new Date(alert.expires))}.</p>
        <a href={alert.source} target="_blank" rel="noreferrer">Ver aviso oficial del INAMHI</a>
      </Popup>
    </Polygon>
  }))
}
