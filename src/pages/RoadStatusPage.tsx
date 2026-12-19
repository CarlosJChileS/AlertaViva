import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { provinces, searchText } from '@/integrations/ecuador'
import { mantaRoads, nationalRoads, roadSources, roadStatuses } from '@/integrations/nationalRoads'
import './public-guides.css'

const ecu911 = 'https://www.ecu911.gob.ec/consulta-de-vias/'
export function RoadStatusPage() {
  const [params, setParams] = useSearchParams()
  const province = provinces.find(({ name }) => name === params.get('provincia'))?.name ?? ''
  const [status, setStatus] = useState('')
  const [query, setQuery] = useState('')
  const terms = searchText(query).split(/\s+/).filter(Boolean)
  const matches = nationalRoads.filter(([area, name, state, detail, , alternate]) =>
    (!province || province === area) && (!status || status === state) &&
    terms.every(term => searchText([area, name, detail, alternate].join(' ')).includes(term)))

  return (
    <div className="public-guide">
      <header className="public-guide__hero">
        <h1>Estado de las vías</h1>
        <p>Consulta cierres, restricciones y rutas alternas en Ecuador antes de salir.</p>
        <div className="public-guide__links">
          <a className="button button--primary" href={ecu911} target="_blank" rel="noreferrer">Consultar vías en ECU 911</a>
          <Link className="button button--secondary" to="/mapa?capa=vias&provincia=ecuador">Ver vías y puentes en el mapa</Link>
        </div>
      </header>
      <section aria-labelledby="national-roads">
        <h2 id="national-roads">Buscar novedades viales en Ecuador</h2>
        <p>Reportes del 17 al 19 de diciembre de 2026. Si un tramo no aparece, su estado puede ser desconocido. Consulta ECU 911 antes de salir.</p>
        <div className="public-guide__links">
          <a href="https://www.mit.gob.ec/wp-content/uploads/downloads/2026/12/RVE_VIE18DIC.pdf" target="_blank" rel="noreferrer">Informe de la Red Vial Estatal · 18 de diciembre</a>
          <a href={roadSources.metro.url} target="_blank" rel="noreferrer">Reporte nacional · 19 de diciembre</a>
          <a href="#manta-roads">Avisos locales de Manta</a>
        </div>
        <div className="public-guide__filters">
          <label>Tramo, sector o carretera
            <input className="input" type="search" value={query} placeholder="Alóag, E25, Briceño…" onChange={event => setQuery(event.target.value)} />
          </label>
          <label>Provincia
            <select className="select" value={province} onChange={event => {
              setParams(event.target.value ? { provincia: event.target.value } : {}, { replace: true, preventScrollReset: true })
            }}>
              <option value="">Todas las provincias</option>
              {provinces.map(({ name }) => <option key={name}>{name}</option>)}
            </select>
          </label>
          <label>Estado reportado
            <select className="select" value={status} onChange={event => setStatus(event.target.value)}>
              <option value="">Todos los estados</option>
              {Object.entries(roadStatuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
        </div>
        <p role="status">{matches.length ? `${matches.length} tramos documentados` : 'Sin reportes para esta búsqueda. Consulta ECU 911 para verificar el tramo.'}</p>
        <ul className="public-guide__grid">
          {matches.map(([area, name, state, detail, source, alternate, incident]) => (
            <li key={name} className="public-guide__card">
              <span className="public-guide__note">{area}</span>
              <h3>{name}</h3>
              <strong className={`public-guide__road-state public-guide__road-state--${state}`}>{roadStatuses[state]}</strong>
              <p>{detail}</p>
              {alternate && <p><strong>Alternativa indicada en el reporte</strong> · {alternate}</p>}
              <div className="public-guide__links">
                <a href={roadSources[source].url} target="_blank" rel="noreferrer">{roadSources[source].name}</a>
                <Link to={`/mapa?${new URLSearchParams({ capa: 'vias', provincia: area, ...(incident ? { incidente: incident } : {}) })}`}>{incident ? 'Ver referencia del tramo' : 'Ver avisos de la provincia en el mapa'}</Link>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="manta-roads">
        <h2 id="manta-roads">Nueve avisos viales de Manta</h2>
        <p>El afiche compartido carece de un corte verificable. Las fuentes públicas enlazadas documentan afectaciones del 18 de diciembre de 2026. Consulta el estado actual antes de viajar y respeta los cierres señalizados.</p>
        <ul className="public-guide__grid">
          {mantaRoads.map((road) => (
            <li key={road.name} className="public-guide__card">
              <h3>{road.name}</h3>
              <strong>{road.status}</strong>
              <p>{road.detail}</p>
              <div className="public-guide__links">
                {road.source ? <a href={road.source} target="_blank" rel="noreferrer">{road.confidence}</a> : <span className="public-guide__note">Aviso sin corroboración independiente</span>}
                {road.incident && <Link to={`/mapa?provincia=Manab%C3%AD&incidente=${road.incident}`}>Ver en el mapa</Link>}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
