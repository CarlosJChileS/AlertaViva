import { useState } from 'react'
import { Link } from 'react-router-dom'
import { searchText } from '@/integrations/ecuador'
import archive from '@/integrations/official/riskDocuments.json'
import { formatSourceTime, usePublicSnapshot } from '@/integrations/usePublicSnapshot'
import './public-guides.css'

const agency = 'https://www.gestionderiesgos.gob.ec'
const collections = [
  { kind: 'lluvias', label: 'Lluvias y El Niño', emoji: '🌧️' },
  { kind: 'monitoreo', label: 'Monitoreo diario', emoji: '🔎' },
  { kind: 'incendios', label: 'Incendios forestales', emoji: '🔥' },
  { kind: 'historico', label: 'Sismos y oleajes', emoji: '🌊' },
]
const fileYear = (url: string) => url.match(/\/uploads\/(?:downloads\/)?(\d{4})\//)?.[1]
const pageSize = 24
const count = new Intl.NumberFormat('es-EC')
const dateLabel = new Intl.DateTimeFormat('es-EC', { dateStyle: 'long', timeZone: 'America/Guayaquil' })

async function loadArchive(signal: AbortSignal): Promise<typeof archive & { partial: boolean; consultedAt: number }> {
  const response = await fetch('/api/risk-reports', { signal })
  if (!response.ok) throw new Error('El archivo oficial no respondió.')
  return response.json()
}

export function RiskReportsPage() {
  const { snapshot, status } = usePublicSnapshot('risk-archive', loadArchive)
  const [query, setQuery] = useState('')
  const [collection, setCollection] = useState('')
  const [year, setYear] = useState('')
  const [visible, setVisible] = useState(pageSize)
  const live = snapshot?.data
  const documents = live?.partial
    ? [...new Map([...live.documents, ...archive.documents].reverse().map(record => [record[3], record])).values()].reverse()
    : live?.documents ?? archive.documents
  const years = [...new Set(documents.map(([, , , url]) => fileYear(url)).filter(Boolean))].sort().reverse()
  const terms = searchText(query).split(/\s+/).filter(Boolean)
  const filtered = documents.filter(([kind, title, area, url]) =>
    (!collection || kind === collection) && (!year || fileYear(url) === year) &&
    terms.every(term => searchText(`${title} ${area} ${url}`).includes(term)))
  const series = (live?.series.length ? live.series : archive.series)
    .filter(([title, url]) => terms.every(term => searchText(`${title} ${url}`).includes(term)))

  return (
    <div className="page public-guide">
      <header className="public-guide__hero">
        <h1>Informes de Gestión de Riesgos</h1>
        <p>{count.format(documents.length)} PDF enlazados desde la Secretaría Nacional de Gestión de Riesgos.</p>
        <p className="field__hint">{live?.consultedAt
          ? `Última consulta al índice oficial: ${formatSourceTime(live.consultedAt)}.`
          : `Se muestra el índice guardado del ${dateLabel.format(new Date(`${archive.consultedOn}T12:00:00-05:00`))}.`}
          {' '}{status === 'offline' ? 'Sin conexión.' : status === 'error' ? 'La fuente no respondió en la última consulta.' : live?.partial ? 'Algunas colecciones muestran el índice guardado.' : 'El directorio consulta la fuente cada hora.'}</p>
        <div className="public-guide__links">
          <a className="button button--primary" href={`${agency}/informes-de-situacion-actual-por-eventos-adversos-ecuador/`} target="_blank" rel="noreferrer">Abrir el archivo oficial 2016–2026</a>
          <Link className="button button--secondary" to="/mapa?provincia=ecuador">Ver mapa de Ecuador</Link>
          <Link className="button button--secondary" to="/fuentes-oficiales">Más fuentes oficiales</Link>
        </div>
      </header>
      <section aria-labelledby="report-search">
        <h2 id="report-search">Buscar informes e infografías</h2>
        <div className="public-guide__filters">
          <label>Provincia, cantón o número de informe
            <input className="input" type="search" value={query} placeholder="Manabí, San Vicente, 155…" onChange={event => { setQuery(event.target.value); setVisible(pageSize) }} />
          </label>
          <label>Colección
            <select className="select" value={collection} onChange={event => { setCollection(event.target.value); setVisible(pageSize) }}>
              <option value="">Todas las colecciones</option>
              {collections.map(({ kind, label, emoji }) => <option key={kind} value={kind}>{emoji} {label}</option>)}
            </select>
          </label>
          <label>Año del archivo
            <select className="select" value={year} onChange={event => { setYear(event.target.value); setVisible(pageSize) }}>
              <option value="">Todos los años</option>
              {years.map(value => <option key={value}>{value}</option>)}
            </select>
          </label>
        </div>
        <p role="status">{count.format(filtered.length)} documentos encontrados</p>
        <ul className="public-guide__grid">
          {filtered.slice(0, visible).map(([kind, title, area, url]) => {
            const source = collections.find(item => item.kind === kind)
            return <li key={url} className="public-guide__card">
              <p className="field__hint"><span aria-hidden="true">{source?.emoji}</span> {source?.label}</p>
              <h3>{title}</h3>
              {area && <p>{area}</p>}
              <a href={url} target="_blank" rel="noreferrer" aria-label={`Abrir PDF: ${title}`}>Abrir PDF oficial</a>
            </li>
          })}
        </ul>
        {visible < filtered.length && <button className="button button--secondary" type="button" onClick={() => setVisible(value => value + pageSize)}>Ver más informes</button>}
      </section>
      <details className="public-guide__card">
        <summary>Series del archivo histórico oficial ({series.length})</summary>
        <ul>{series.map(([title, url]) => <li key={url}><a href={url} target="_blank" rel="noreferrer">{title}</a></li>)}</ul>
      </details>
    </div>
  )
}
