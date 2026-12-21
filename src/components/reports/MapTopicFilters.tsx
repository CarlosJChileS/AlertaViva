import { Construction, Droplet, HandHeart, House, Layers3, PackageOpen } from 'lucide-react'

export type MapTopic = 'all' | 'affects' | 'roads' | 'help' | 'shelter' | 'donation' | 'needs'
const mainTopics = [
  { id: 'affects', label: 'Afectaciones', Icon: Droplet },
  { id: 'roads', label: 'Vías', Icon: Construction },
  { id: 'help', label: 'Ayuda', Icon: HandHeart },
] as const
const aidTopics = [
  { id: 'shelter', label: 'Refugios', Icon: House },
  { id: 'donation', label: 'Acopios', Icon: PackageOpen },
  { id: 'needs', label: 'Falta ayuda', Icon: HandHeart },
] as const

export function isAidTopic(topic: MapTopic) {
  return topic === 'help' || aidTopics.some(option => option.id === topic)
}

export function matchesMapTopic(topic: MapTopic, item: {
  category: string; origin?: string; needs?: readonly string[]
}) {
  const { category } = item
  const road = ['road', 'bridge', 'blocked_road'].includes(category)
  const shelter = category === 'community_shelter'
  const donation = category === 'donation_center'
  const needs = category === 'aidGap' || item.origin === 'request'
  switch (topic) {
    case 'all': return true
    case 'roads': return road
    case 'shelter': return shelter
    case 'donation': return donation
    case 'needs': return needs || Boolean(item.needs?.length)
    case 'help': return shelter || donation || needs || Boolean(item.needs?.length)
    case 'affects': return !road && !shelter && !donation && !needs
  }
}

export function MapTopicFilters({ value, onChange, label }: {
  value: MapTopic
  onChange: (topic: MapTopic) => void
  label: string
}) {
  const aid = isAidTopic(value)
  return <div className="map-topic-filters" role="group" aria-label={label}>
    <div className="map-topic-filters__primary">
      {mainTopics.map(({ id, label: name, Icon }) => {
        const pressed = value === id || (id === 'help' && aid)
        return <button key={id} type="button" className="button button--secondary" data-topic={id}
          aria-pressed={pressed} onClick={() => onChange(id === value ? 'all' : id)}>
          <Icon size={18} aria-hidden="true" />{name}
        </button>
      })}
    </div>
    {aid && <div className="map-topic-filters__actions" role="group" aria-label="Tipo de ayuda">
      {aidTopics.map(({ id, label: name, Icon }) => <button key={id} type="button" className="button button--secondary"
        data-topic={id} aria-pressed={value === id} onClick={() => onChange(value === id ? 'help' : id)}>
        <Icon size={16} aria-hidden="true" />{name}
      </button>)}
    </div>}
    <button type="button" className="button button--secondary map-topic-filters__reset" onClick={() => onChange('all')}>
      <Layers3 size={15} aria-hidden="true" /> Ver todo
    </button>
  </div>
}
