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
  const [checkedAt, setCheckedAt] = useState<Date | null>(null)
  const [now, setNow] = useState(Date.now)

  useEffect(() => {
    let request: AbortController | undefined
    let lastAttempt = 0
    function refresh() {
      const time = Date.now()
      setNow(time)
      if (document.hidden || (time - lastAttempt < 5 * 60 * 1000 && lastAttempt !== 0)) return
      lastAttempt = time
      request?.abort()
      const controller = new AbortController()
      request = controller
      void loadAlerts(controller.signal).then(value => {
        if (controller.signal.aborted) return
        setResult(value)
        setCheckedAt(new Date())
        setFailed(false)
      }).catch(() => {
        if (!controller.signal.aborted) setFailed(true)
      })
    }
    refresh()
    const interval = window.setInterval(refresh, 30_000)
    function refreshAfterReconnect() {
      lastAttempt = 0
      refresh()
    }
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('online', refreshAfterReconnect)
    return () => {
      request?.abort()
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('online', refreshAfterReconnect)
    }
  }, [])

  const alerts = result?.alerts.filter(alert => Date.parse(alert.expires) > now) ?? []

  return (
    <section className="panel stack" aria-labelledby="inamhi-heading">
      <h2 id="inamhi-heading" className="panel__title">Alertas meteorológicas de INAMHI</h2>
      {failed ? <p role="status">{result ? 'No se pudo actualizar el canal de INAMHI. Se muestra la última consulta.' : 'No se pudo consultar el canal de INAMHI.'}</p> : null}
      {!result && !failed ? <p role="status">Consultando alertas oficiales…</p> : null}
      {result?.incomplete ? <p role="status">Algunos documentos del canal no pudieron consultarse.</p> : null}
      {result && !result.incomplete && !alerts.length && !failed ? <p>No se encontraron avisos vigentes en las publicaciones recientes del canal.</p> : null}
      {alerts.map(alert => (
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
        {checkedAt && <> Última consulta: <time dateTime={checkedAt.toISOString()}>{formatter.format(checkedAt)}</time>.</>}
      </p>
    </section>
  )
}
