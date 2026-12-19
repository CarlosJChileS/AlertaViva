import { formatSourceTime } from '@/integrations/usePublicSnapshot'

export function SourceStatus({ status, checkedAt, retry }: {
  status: 'loading' | 'ready' | 'offline' | 'error'
  checkedAt?: number
  retry?: () => void
}) {
  return (
    <div className="source-status">
      {status === 'offline' && <p role="status">{checkedAt ? 'Sin conexión. Se muestra la última consulta guardada.' : 'Sin conexión y sin una consulta guardada.'}</p>}
      {status === 'error' && <p role="status">{checkedAt ? 'La fuente no respondió. Se muestra la última consulta guardada.' : 'La fuente no respondió.'}</p>}
      {status === 'loading' && <p role="status">{checkedAt ? 'Comprobando si hay datos nuevos…' : 'Consultando la fuente…'}</p>}
      {checkedAt && <p className="field__hint">Última consulta exitosa <time dateTime={new Date(checkedAt).toISOString()}>{formatSourceTime(checkedAt)}</time></p>}
      {status === 'error' && retry && <button type="button" className="button button--secondary" onClick={retry}>Reintentar</button>}
    </div>
  )
}
