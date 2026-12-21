import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { SourceStatus } from '@/components/ui/SourceStatus'
import { formatSourceTime, usePublicSnapshot } from '../usePublicSnapshot'

type Bulletin = { source: string; title: string; url: string; publishedAt: string | null }
type BulletinSnapshot = { checkedAt: number; unavailable: string[]; items: Bulletin[] }

async function loadBulletins(signal: AbortSignal): Promise<BulletinSnapshot> {
  const response = await fetch('/api/authority-bulletins', { signal })
  if (!response.ok) throw new Error('No se pudo consultar a las autoridades.')
  return response.json()
}

export function AuthorityBulletins() {
  const { snapshot, status, retry } = usePublicSnapshot('authority-bulletins', loadBulletins)
  const [source, setSource] = useState('')
  const [expanded, setExpanded] = useState(false)
  const data = snapshot?.data
  const sources = [...new Set(data?.items.map(item => item.source))]
  const items = (data?.items ?? []).filter(item => !source || item.source === source)
  const visible = expanded ? items : items.slice(0, 5)
  const heading = useId()

  return <section className="panel stack" aria-labelledby={heading}>
    <h2 className="panel__title" id={heading}>Boletines de autoridades</h2>
    {sources.length > 0 && <label className="field">
      <span className="field__label">Autoridad</span>
      <select className="select" value={source} onChange={event => { setSource(event.target.value); setExpanded(false) }}>
        <option value="">Todas las autoridades</option>
        {sources.map(name => <option key={name}>{name}</option>)}
      </select>
    </label>}
    {visible.length > 0 && <ul className="map-point-list">
      {visible.map(item => <li key={item.url} className="authority-bulletin">
        <p className="field__hint">{item.source}{item.publishedAt && <> · <time dateTime={item.publishedAt}>{formatSourceTime(Date.parse(item.publishedAt))}</time></>}</p>
        <a href={item.url} target="_blank" rel="noreferrer">{item.title}</a>
      </li>)}
    </ul>}
    {items.length > 5 && <button type="button" className="button button--secondary" aria-expanded={expanded}
      onClick={() => setExpanded(value => !value)}>{expanded ? 'Ver menos boletines' : 'Ver todos los boletines'}</button>}
    {data?.unavailable.length ? <p className="field__hint">Sin respuesta en la última consulta: {data.unavailable.join(', ')}.</p> : null}
    {status === 'ready' && !visible.length && <p className="field__hint">Sin publicaciones relacionadas en los canales consultados.</p>}
    <SourceStatus status={status} checkedAt={data?.checkedAt} retry={retry} />
    <Link to="/fuentes-oficiales" className="field__hint">Consultar el directorio de fuentes oficiales</Link>
  </section>
}
