import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { provinces, searchText } from '@/integrations/ecuador'
import { directOfficialSources, officialGeoViewers, scannedOfficialSources } from '@/integrations/official/sources'
import { censusManabiCantons, censusManabiSource, censusNationalPopulation, censusNationalSource, censusProvincePopulation, censusViewer, formatPopulation } from '@/integrations/official/population'
import './public-guides.css'

const groups = [
  { title: 'Geovisores de población y territorio', sources: officialGeoViewers },
  { title: 'Portales con búsqueda automática de noticias', sources: Object.values(scannedOfficialSources) },
  { title: 'Portales de consulta directa', sources: directOfficialSources },
]

export function OfficialSourcesPage() {
  const [query, setQuery] = useState('')
  const [params, setParams] = useSearchParams()
  const province = provinces.find(({ name }) => name === params.get('provincia'))?.name
  const [canton, setCanton] = useState('')
  const cantonPopulation = province === 'Manabí' ? censusManabiCantons.find(([name]) => name === canton)?.[1] : undefined
  const population = cantonPopulation ?? (province ? censusProvincePopulation[province] : censusNationalPopulation)
  const populationArea = cantonPopulation !== undefined ? `Cantón ${canton}` : province ?? 'Ecuador'
  useEffect(() => {
    if (window.location.hash === '#poblacion') document.getElementById('poblacion')?.scrollIntoView()
  }, [])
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
    <section className="public-guide__card census-panel" id="poblacion" aria-labelledby="population-title">
      <h2 id="population-title">Población residente · Censo 2022</h2>
      <div className="public-guide__filters">
        <label>Provincia del censo
          <select className="select" value={province ?? ''} onChange={event => {
            setCanton('')
            setParams(event.target.value ? { provincia: event.target.value } : {}, { replace: true })
          }}>
            <option value="">Ecuador</option>
            {provinces.map(({ name }) => <option key={name}>{name}</option>)}
          </select>
        </label>
        {province === 'Manabí' && <label>Cantón de Manabí
          <select className="select" value={canton} onChange={event => setCanton(event.target.value)}>
            <option value="">Toda la provincia</option>
            {censusManabiCantons.map(([name]) => <option key={name}>{name}</option>)}
          </select>
        </label>}
      </div>
      <p role="status"><strong>{formatPopulation(population)}</strong> habitantes · {populationArea}</p>
      <div className="public-guide__links">
        <a href={cantonPopulation === undefined ? censusNationalSource : censusManabiSource} target="_blank" rel="noreferrer">Fuente INEC · resultados censales</a>
        <a href={censusViewer} target="_blank" rel="noreferrer">Explorar otros cantones y parroquias</a>
      </div>
    </section>
    <div className="public-guide__filters">
      <label>Buscar por institución o tema
        <input className="input" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Ej. población, vías, inundaciones" />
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
