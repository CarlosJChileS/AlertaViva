import { useEffect, useState } from 'react'
import { alertFeed, loadAlerts } from './alerts'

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
  const [result, setResult] = useState<Awaited<ReturnType<typeof loadAlerts>> | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    void loadAlerts(controller.signal).then(value => {
      if (!controller.signal.aborted) setResult(value)
    }).catch(() => {
      if (!controller.signal.aborted) setFailed(true)
    })
    return () => controller.abort()
  }, [])

  return (
    <section className="panel stack" aria-labelledby="inamhi-heading">
      <h2 id="inamhi-heading" className="panel__title">Alertas meteorológicas de INAMHI</h2>
      {failed ? <p role="status">No se pudo consultar el canal de INAMHI.</p> : null}
      {!result && !failed ? <p role="status">Consultando alertas oficiales…</p> : null}
      {result?.incomplete ? <p role="status">Algunos documentos del canal no pudieron consultarse.</p> : null}
      {result && !result.incomplete && !result.alerts.length ? <p>No se encontraron avisos vigentes en las publicaciones recientes del canal.</p> : null}
      {result?.alerts.map(alert => (
        <article className="stack" key={alert.id}>
          <h3 className="panel__title">{alert.headline}</h3>
          <p>{severity[alert.severity] ?? 'Severidad sin especificar'}{alert.area ? ` · ${alert.area}` : ''}</p>
          <p>{alert.description}</p>
          {alert.instruction ? <details><summary>Recomendaciones de INAMHI</summary><p style={{ whiteSpace: 'pre-line' }}>{alert.instruction}</p></details> : null}
          <p className="field__hint">Publicado {formatter.format(new Date(alert.issued))}. Vence {formatter.format(new Date(alert.expires))}.</p>
          <a href={alert.source} target="_blank" rel="noreferrer">Ver documento de alerta</a>
        </article>
      ))}
      <p className="field__hint">
        Fuente: <a href={alertFeed} target="_blank" rel="noreferrer">INAMHI, canal de alertas CAP</a>.
      </p>
    </section>
  )
}
