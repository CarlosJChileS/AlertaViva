import { useEffect, useState } from 'react'
import { ExternalLink, Siren } from 'lucide-react'
import { SourceStatus } from '@/components/ui/SourceStatus'
import { alertFeed, loadAlerts } from './alerts'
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

export function OfficialAlerts() {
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

  return (
    <section className="panel stack" aria-labelledby="inamhi-heading">
      <h2 id="inamhi-heading" className="panel__title"><Siren aria-hidden="true" size={22} /> Alertas meteorológicas de INAMHI</h2>
      {result?.incomplete ? <p role="status">Algunos documentos del canal no pudieron consultarse.</p> : null}
      {result && !result.incomplete && !alerts.length && status === 'ready' ? <p>No se encontraron avisos vigentes en las publicaciones recientes del canal.</p> : null}
      {alerts.map(alert => (
        <article className="official-alert-card stack" key={alert.id}>
          <h3 className="panel__title">{alert.headline}</h3>
          <p className="official-alert-card__area"><strong>{severity[alert.severity] ?? 'Severidad sin especificar'}</strong>{alert.area ? ` · ${alert.area}` : ''}</p>
          {alert.description && <details><summary>Ver zonas y descripción</summary><p>{alert.description}</p></details>}
          {alert.instruction ? <details><summary>Recomendaciones de INAMHI</summary><p style={{ whiteSpace: 'pre-line' }}>{alert.instruction}</p></details> : null}
          <p className="field__hint">Publicado {formatter.format(new Date(alert.issued))}. Vence {formatter.format(new Date(alert.expires))}.</p>
          <a className="inline-action" href={alert.source} target="_blank" rel="noreferrer">Ver documento <ExternalLink aria-hidden="true" size={14} /></a>
        </article>
      ))}
      <SourceStatus status={status} checkedAt={snapshot?.checkedAt} retry={retry} />
      <a className="field__hint" href={alertFeed} target="_blank" rel="noreferrer">Fuente INAMHI, canal CAP</a>
    </section>
  )
}
