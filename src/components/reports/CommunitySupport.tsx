import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { HandHeart, MapPin, Phone, Search } from 'lucide-react'
import { provinces, searchText } from '@/integrations/ecuador'
import { campaignCategories, manabiCampaigns, type CampaignCategory } from '@/integrations/official/manabiCampaigns'
import { ecuadorAidServices } from '@/integrations/official/ecuadorAidServices'
import { AidDirections } from './AidDirections'

const reportDate = new Intl.DateTimeFormat('es-EC', { dateStyle: 'long', timeZone: 'UTC' })
const campaigns = [...manabiCampaigns, ...ecuadorAidServices]
const matchesArea = (area: string, filter: string) => !filter || area === filter || area === 'Ecuador'

export function CommunitySupport() {
  const [params, setParams] = useSearchParams()
  const requestedCategory = params.get('apoyo') ?? ''
  const category = Object.hasOwn(campaignCategories, requestedCategory) ? requestedCategory as CampaignCategory : ''
  const province = params.get('zona') ?? ''
  const [query, setQuery] = useState('')
  const terms = searchText(query).trim().split(/\s+/).filter(Boolean)
  const results = campaigns.filter(campaign => {
    const area = campaign.province ?? 'Manabí'
    const text = searchText([campaign.name, campaign.location, campaign.details, area, campaignCategories[campaign.category]].join(' '))
    return (!category || campaign.category === category) && matchesArea(area, province) && terms.every(term => text.includes(term))
  })
  const updateFilter = (key: 'apoyo' | 'zona', value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    if (key === 'zona' && value && category && !campaigns.some(campaign =>
      campaign.category === category && (campaign.province ?? 'Manabí') === value,
    )) next.delete('apoyo')
    setParams(next, { replace: true, preventScrollReset: true })
  }

  return <section id="apoyo-comunitario" className="section help-page__distribution" aria-labelledby="community-support-title">
    <div className="help-page__section-heading">
      <h2 id="community-support-title" className="section__title"><HandHeart size={22} aria-hidden="true" /> Servicios y apoyo en Ecuador</h2>
      <p className="field__hint">Convocatorias de diciembre de 2026 y canales públicos de atención. Confirma los horarios y puntos de atención antes de ir.</p>
    </div>
    <div className="help-page__service-filters">
      <label className="field">
        <span className="field__label">Tipo de apoyo comunitario</span>
        <select className="select" value={category} onChange={event => updateFilter('apoyo', event.target.value)}>
          <option value="">Todos los tipos</option>
          {Object.entries(campaignCategories).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
      <label className="field">
        <span className="field__label"><MapPin size={16} aria-hidden="true" /> Provincia o cobertura</span>
        <select className="select" value={province} onChange={event => updateFilter('zona', event.target.value)}>
          <option value="">Todas las zonas</option>
          <option value="Ecuador">Canales de cobertura nacional</option>
          {provinces.map(({ name }) => <option key={name}>{name}</option>)}
        </select>
      </label>
      <label className="field">
        <span className="field__label"><Search size={16} aria-hidden="true" /> Buscar en apoyo comunitario</span>
        <input type="search" className="input" value={query} onChange={event => setQuery(event.target.value)} placeholder="Colchones, agua, barrio o centro" />
      </label>
    </div>
    <p className="field__hint" role="status">{results.length ? `${results.length} convocatorias` : 'No hay convocatorias que coincidan con la búsqueda.'}</p>
    <div className="help-page__resource-grid">
      {results.map(campaign => {
        const expired = campaign.endsAt && Date.parse(campaign.endsAt) <= Date.now()
        return <article key={campaign.name} className="panel stack">
          <span className="help-page__eyebrow">{campaignCategories[campaign.category]} · {campaign.province === 'Ecuador' ? 'Nacional' : campaign.province ?? 'Manabí'}</span>
          <h3 className="panel__title">{campaign.name}</h3>
          <p>{campaign.details}</p>
          {campaign.location && <p className="field__hint"><MapPin size={14} aria-hidden="true" /> {campaign.location}</p>}
          {campaign.schedule && <p className="field__hint">{campaign.schedule}</p>}
          {campaign.mapIncidentId && <Link to={`/mapa?${new URLSearchParams({ provincia: 'Manabí', incidente: campaign.mapIncidentId })}`}>
            Ver el barrio en el mapa
          </Link>}
          {campaign.directionsAddress && !expired && <AidDirections name={campaign.name} address={campaign.directionsAddress} />}
          {campaign.reportedOn && <p className="field__hint">Reportado el <time dateTime={campaign.reportedOn}>{reportDate.format(new Date(campaign.reportedOn))}</time></p>}
          {campaign.publicPhone && <div><a className="button button--secondary" href={`tel:${campaign.publicPhone}`}><Phone size={16} aria-hidden="true" /> Llamar al {campaign.publicPhone}</a></div>}
          {campaign.contact && <a href={campaign.contact.url} target="_blank" rel="noreferrer">{campaign.contact.label}</a>}
          {campaign.source && <a href={campaign.source.url} target="_blank" rel="noreferrer">{campaign.source.label}</a>}
          <strong className="field__hint">{expired ? 'Horario anunciado finalizado' : campaign.publicPhone && !campaign.reportedOn ? 'Canal oficial' : 'Vigencia por confirmar'}</strong>
        </article>
      })}
    </div>
  </section>
}
