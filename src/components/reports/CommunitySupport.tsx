import { useState } from 'react'
import { HandHeart, MapPin, Search } from 'lucide-react'
import { searchText } from '@/integrations/ecuador'
import { campaignCategories, manabiCampaigns, type CampaignCategory } from '@/integrations/official/manabiCampaigns'

export function CommunitySupport() {
  const [category, setCategory] = useState<CampaignCategory | ''>('')
  const [query, setQuery] = useState('')
  const terms = searchText(query).trim().split(/\s+/).filter(Boolean)
  const results = manabiCampaigns.filter(campaign => {
    const text = searchText([campaign.name, campaign.location, campaign.details, campaignCategories[campaign.category]].join(' '))
    return (!category || campaign.category === category) && terms.every(term => text.includes(term))
  })

  return <section id="apoyo-comunitario" className="section help-page__distribution" aria-labelledby="community-support-title">
    <div className="help-page__section-heading">
      <h2 id="community-support-title" className="section__title"><HandHeart size={22} aria-hidden="true" /> Apoyo comunitario en Manta y Montecristi</h2>
      <p className="field__hint">Convocatorias de los afiches de diciembre de 2026. Confirma vigencia, ubicación e insumos directamente con la organización antes de ir.</p>
    </div>
    <div className="help-page__resource-grid">
      <label className="field">
        <span className="field__label">Tipo de apoyo comunitario</span>
        <select className="select" value={category} onChange={event => setCategory(event.target.value as CampaignCategory | '')}>
          <option value="">Todos los tipos</option>
          {Object.entries(campaignCategories).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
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
          <span className="help-page__eyebrow">{campaignCategories[campaign.category]}</span>
          <h3 className="panel__title">{campaign.name}</h3>
          <p>{campaign.details}</p>
          {campaign.location && <p className="field__hint"><MapPin size={14} aria-hidden="true" /> {campaign.location}</p>}
          {campaign.schedule && <p className="field__hint">{campaign.schedule}</p>}
          {campaign.contact && <a href={campaign.contact.url} target="_blank" rel="noreferrer">{campaign.contact.label}</a>}
          <strong className="field__hint">{expired ? 'Horario anunciado finalizado' : 'Vigencia por confirmar'}</strong>
        </article>
      })}
    </div>
  </section>
}
