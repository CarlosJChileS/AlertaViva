import { Construction, House, TriangleAlert } from 'lucide-react'
import type { ManabiNewsItem } from '@/integrations/news/manabi'
import { manabiCantonNames, manabiCantonSource, matchesManabiCanton, type ManabiCantonName } from '@/integrations/official/manabiCantons'
import { mantaRoads, nationalRoads, roadSources, roadStatuses } from '@/integrations/nationalRoads'
import { ManabiNewsIndex } from './ManabiNewsLayer'
import { CityAidList } from './ManabiAidPoints'
import { manabiCantonArea } from './ManabiCantonsLayer'

export function CantonSelector({ selected, onSelect }: {
  selected?: ManabiCantonName
  onSelect: (name?: ManabiCantonName) => void
}) {
  return <label className="field">
    <span className="field__label">Cantón de Manabí</span>
    <select className="select" value={selected ?? ''} onChange={event => {
      onSelect(manabiCantonNames.find(name => name === event.target.value))
    }}>
      <option value="">Toda la provincia</option>
      {manabiCantonNames.map(name => <option key={name}>{name}</option>)}
    </select>
  </label>
}

export function cantonNoticeCounts(items: readonly ManabiNewsItem[]) {
  return Object.fromEntries(manabiCantonNames.map(name => [name,
    items.filter(item => matchesManabiCanton(name, item.canton, item.province ?? 'Manabí')).length]))
}

export function ManabiCantonPanel({ canton, items }: { canton: ManabiCantonName; items: readonly ManabiNewsItem[] }) {
  const local = items.filter(item => matchesManabiCanton(canton, item.canton, item.province ?? 'Manabí'))
    .sort((left, right) => Date.parse(right.publishedAt) - Date.parse(left.publishedAt))
  const roads = local.filter(item => item.category === 'road' || item.category === 'bridge')
  const roadIds = new Set(roads.map(item => item.id))
  const notices = local.filter(item => !roadIds.has(item.id))
  const localBulletins = canton === 'Manta' ? mantaRoads.filter(road => !road.incident || !roadIds.has(road.incident)) : []
  const nationalBulletins = nationalRoads.filter(([province, name, , , , , incident]) => province === 'Manabí' &&
    (!incident || !roadIds.has(incident)) && (matchesManabiCanton(canton, name, province) ||
      canton === 'Puerto López' && /Machalilla|Ayampe/i.test(name)))

  return <section className="canton-brief" aria-labelledby="canton-brief-title" id="canton-brief" tabIndex={-1}>
    <header>
      <h2 id="canton-brief-title">{canton}</h2>
      <p className="field__hint">Consulta la fecha y la fuente de cada reporte.</p>
    </header>
    <nav className="button-row" aria-label="Secciones de la ficha cantonal">
      <a className="button button--secondary" href="#canton-notices"><TriangleAlert size={16} aria-hidden="true" /> Avisos</a>
      <a className="button button--secondary" href="#canton-roads"><Construction size={16} aria-hidden="true" /> Vías y puentes</a>
      <a className="button button--secondary" href="#canton-shelters"><House size={16} aria-hidden="true" /> Refugios</a>
    </nav>
    <section id="canton-notices" aria-labelledby="canton-notices-title">
      <h3 className="panel__title" id="canton-notices-title">Avisos ({notices.length})</h3>
      {notices.length ? <ManabiNewsIndex items={notices} individual /> : <p>No hay avisos documentados para este cantón.</p>}
    </section>
    <section id="canton-roads" aria-labelledby="canton-roads-title">
      <h3 className="panel__title" id="canton-roads-title">Vías y puentes ({roads.length + localBulletins.length + nationalBulletins.length})</h3>
      {roads.length > 0 && <ManabiNewsIndex items={roads} individual />}
      {(localBulletins.length > 0 || nationalBulletins.length > 0) && <ul className="map-point-list">
        {localBulletins.map(({ name, status, detail, source, confidence }) => <li key={name}><details>
          <summary>{name} · {status}</summary>
          <p>{detail}</p>
          {source ? <a href={source} target="_blank" rel="noreferrer">{confidence}</a> : <p>Aviso comunitario con fecha y estado por confirmar.</p>}
        </details></li>)}
        {nationalBulletins.map(([, name, status, detail, source]) => <li key={name}><details>
          <summary>{name} · {roadStatuses[status]}</summary>
          <p>{detail}</p>
          <a href={roadSources[source].url} target="_blank" rel="noreferrer">{roadSources[source].name}</a>
        </details></li>)}
      </ul>}
      {!roads.length && !localBulletins.length && !nationalBulletins.length && <p>No hay reportes viales documentados para este cantón.</p>}
    </section>
    <section id="canton-shelters" aria-label="Refugios">
      <CityAidList city={manabiCantonArea(canton)} kind="shelter" />
    </section>
    <a className="field__hint" href={manabiCantonSource} target="_blank" rel="noreferrer">Cartografía cantonal de referencia · CONALI / EEQ, DPA 2019</a>
  </section>
}
