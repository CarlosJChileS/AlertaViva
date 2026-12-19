import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { HandHeart, MapPin, Phone, Search } from 'lucide-react'
import { searchText } from '@/integrations/ecuador'
import { campaignCategories, manabiCampaigns, type CampaignCategory } from '@/integrations/official/manabiCampaigns'

const reportDate = new Intl.DateTimeFormat('es-EC', { dateStyle: 'long', timeZone: 'UTC' })

export function CommunitySupport() {
  const [params, setParams] = useSearchParams()
  const requestedCategory = params.get('apoyo') ?? ''
  const category = Object.hasOwn(campaignCategories, requestedCategory) ? requestedCategory as CampaignCategory : ''
  const [query, setQuery] = useState('')
  const terms = searchText(query).trim().split(/\s+/).filter(Boolean)
  const results = manabiCampaigns.filter(campaign => {
    const text = searchText([campaign.name, campaign.location, campaign.details, campaignCategories[campaign.category]].join(' '))
    return (!category || campaign.category === category) && terms.every(term => text.includes(term))
  })

  return <section id="apoyo-comunitario" className="section help-page__distribution" aria-labelledby="community-support-title">
    <div className="help-page__section-heading">
      <h2 id="community-support-title" className="section__title"><HandHeart size={22} aria-hidden="true" /> Apoyo comunitario y servicios en Manabí</h2>
      <p className="field__hint">Convocatorias de diciembre de 2026 y canales públicos de atención. Confirma los horarios y puntos de atención antes de ir.</p>
    </div>
    <div className="help-page__resource-grid">
      <label className="field">
        <span className="field__label">Tipo de apoyo comunitario</span>
        <select className="select" value={category} onChange={event => {
          const next = new URLSearchParams(params)
          if (event.target.value) next.set('apoyo', event.target.value)
          else next.delete('apoyo')
          setParams(next, { replace: true, preventScrollReset: true })
        }}>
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
          {campaign.reportedOn && <p className="field__hint">Reportado el <time dateTime={campaign.reportedOn}>{reportDate.format(new Date(campaign.reportedOn))}</time></p>}
          {campaign.publicPhone && <div><a className="button button--secondary" href={`tel:${campaign.publicPhone}`}><Phone size={16} aria-hidden="true" /> Llamar al {campaign.publicPhone}</a></div>}
          {campaign.contact && <a href={campaign.contact.url} target="_blank" rel="noreferrer">{campaign.contact.label}</a>}
          {campaign.source && <a href={campaign.source.url} target="_blank" rel="noreferrer">{campaign.source.label}</a>}
          <strong className="field__hint">{expired ? 'Horario anunciado finalizado' : campaign.publicPhone ? 'Canal oficial' : 'Vigencia por confirmar'}</strong>
        </article>
      })}
    </div>
  </section>
}
