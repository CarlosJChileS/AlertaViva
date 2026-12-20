import { useState } from 'react'
import { Link } from 'react-router-dom'
import { searchText } from '@/integrations/ecuador'
import { directOfficialSources, scannedOfficialSources } from '@/integrations/official/sources'
import './public-guides.css'

const groups = [
  { title: 'Portales con búsqueda automática de noticias', sources: Object.values(scannedOfficialSources) },
  { title: 'Portales de consulta directa', sources: directOfficialSources },
]

export function OfficialSourcesPage() {
  const [query, setQuery] = useState('')
  const terms = searchText(query).split(/\s+/).filter(Boolean)
  const filtered = groups.map(group => ({
    ...group,
    sources: group.sources.filter(([name, topic]) => terms.every(term => searchText(`${name} ${topic}`).includes(term))),
  }))

  return <div className="page public-guide">
    <header className="public-guide__hero">
      <h1>Fuentes oficiales de Ecuador</h1>
      <p>Consulta avisos sobre clima, vías, servicios, salud y ayuda. AlertaViva busca novedades en los canales RSS cada 30 minutos. Las publicaciones detectadas pasan a revisión antes de incorporarse a Noticias o al mapa.</p>
      <div className="public-guide__links">
        <Link className="button button--primary" to="/noticias">Ver noticias</Link>
        <Link className="button button--secondary" to="/informes">Archivo de Gestión de Riesgos</Link>
      </div>
    </header>
    <div className="public-guide__filters">
      <label>Buscar por institución o tema
        <input className="input" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Ej. vías, sismos, ayuda" />
      </label>
    </div>
    {filtered.every(group => group.sources.length === 0) && <p role="status">No se encontraron fuentes para esa búsqueda.</p>}
    {filtered.filter(group => group.sources.length).map(group => <section key={group.title}>
      <h2>{group.title}</h2>
      <ul className="public-guide__grid">
        {group.sources.map(([name, topic, url]) => <li className="public-guide__card" key={name}>
          <h3>{name}</h3>
          <p>{topic}</p>
          <a href={url} target="_blank" rel="noreferrer">Consultar {name}</a>
        </li>)}
      </ul>
    </section>)}
  </div>
}
