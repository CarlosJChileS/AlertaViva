import { useEffect, useState } from 'react'
import { countRecentRainfallReports, rainfallUrl } from './risk'

export function RainfallStatus() {
  const [count, setCount] = useState<number | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    void countRecentRainfallReports(controller.signal).then(value => {
      if (!controller.signal.aborted) setCount(value)
    }).catch(() => {
      if (!controller.signal.aborted) setFailed(true)
    })
    return () => controller.abort()
  }, [])

  return <section className="panel stack" aria-label="Monitoreo de lluvias CZ4">
    <h2 className="panel__title">Monitoreo de lluvias CZ4</h2>
    {failed ? <p role="status">La fuente no está disponible en este momento.</p> : null}
    {count === null && !failed ? <p role="status">Consultando registros de monitoreo…</p> : null}
    {count !== null ? <p><strong>{count.toLocaleString('es-EC')}</strong> registros recibidos por el sistema CZ4 en los últimos siete días.</p> : null}
    <p className="field__hint">Fuente: <a href={rainfallUrl} target="_blank" rel="noreferrer">Gestión de Riesgos de Ecuador</a>.</p>
  </section>
}
