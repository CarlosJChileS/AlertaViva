import type { ManabiNewsItem } from '@/integrations/news/manabi'
import { aidSupplyLabels } from '@/integrations/official/aidConnections'

const dateLabel = new Intl.DateTimeFormat('es-EC', { dateStyle: 'medium', timeZone: 'America/Guayaquil' })

export function AidSituation({ item }: { item: ManabiNewsItem }) {
  const needs = item.needs ?? item.requestedSupplies?.map(supply => aidSupplyLabels[supply])
  if (!needs?.length && !item.aidReceived?.length) return null

  return (
    <div className="aid-situation">
      <div className="aid-situation__needs">
        <strong>{item.origin === 'community' ? 'Necesidades reportadas' : 'Necesidades documentadas'}</strong>
        {needs?.length ? <ul>{needs.map(need => <li key={need}>{need}</li>)}</ul> : <p>Sin inventario reciente de faltantes.</p>}
      </div>
      <div className="aid-situation__received">
        <strong>{item.origin === 'community' ? 'Ayuda recibida según el aviso' : 'Ayuda recibida documentada'}</strong>
        {item.aidReceived?.length ? <ul>{item.aidReceived.map(({ date, detail, source }) => (
          <li key={`${date}-${source.url}`}>
            <time dateTime={date}>{dateLabel.format(new Date(`${date}T12:00:00-05:00`))}</time>{' · '}{detail}{' '}
            <a href={source.url} target="_blank" rel="noreferrer">{source.label}</a>
          </li>
        ))}</ul> : <p>{item.origin === 'request' ? 'Consulta el registro de entregas de esta solicitud.' : 'Sin entregas verificadas para esta comunidad en las fuentes consultadas.'}</p>}
      </div>
    </div>
  )
}
