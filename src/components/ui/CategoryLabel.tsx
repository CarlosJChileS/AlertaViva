import type { NeedCategory, ReportCategory } from '@/lib/alertaviva'

const reportLabels: Record<ReportCategory, string> = {
  flood: 'Inundación',
  flooded_street: 'Calle inundada',
  river_overflow: 'Desbordamiento de río',
  blocked_road: 'Vía bloqueada',
  affected_home: 'Vivienda afectada',
  landslide: 'Deslizamiento',
  service_interruption: 'Servicio interrumpido',
  affected_animals: 'Animales afectados',
  earthquake_damage: 'Daños por sismo',
  volcanic_ash: 'Ceniza o afectación volcánica',
  wildfire: 'Incendio forestal',
  coastal_event: 'Afectación costera',
  storm_damage: 'Daños por tormenta',
  drought_impact: 'Afectación por sequía',
  donation_center: 'Centro de acopio',
  community_shelter: 'Refugio temporal',
  aid_service: 'Servicio de ayuda',
}

const needLabels: Record<NeedCategory, string> = {
  water: 'Agua',
  food: 'Alimentos',
  clothing: 'Ropa',
  hygiene: 'Higiene',
  shelter: 'Refugio',
  transport: 'Transporte',
  animal_aid: 'Ayuda animal',
}

const reportEmoji: Record<ReportCategory, string> = {
  flood: '💧', flooded_street: '🌊', river_overflow: '🏞️', blocked_road: '🚧',
  affected_home: '🏠', landslide: '⛰️', service_interruption: '🔌', affected_animals: '🐾',
  earthquake_damage: '🏚️', volcanic_ash: '🌋', wildfire: '🔥', coastal_event: '🏖️',
  storm_damage: '⛈️', drought_impact: '☀️', donation_center: '📦', community_shelter: '🏕️', aid_service: '🤝',
}

type CategoryLabelProps = {
  category: ReportCategory | NeedCategory
  kind?: 'report' | 'need'
  className?: string
}

export function categoryLabel(
  category: ReportCategory | NeedCategory,
  kind: 'report' | 'need' = 'report',
): string {
  if (kind === 'need') {
    return needLabels[category as NeedCategory] ?? category
  }
  return reportLabels[category as ReportCategory] ?? category
}

export function CategoryLabel({
  category,
  kind = 'report',
  className = '',
}: CategoryLabelProps) {
  const emoji = kind === 'report' ? reportEmoji[category as ReportCategory] : undefined
  return <span className={`category-label ${className}`.trim()}>
    {emoji && <span aria-hidden="true">{emoji}{' '}</span>}
    <span>{categoryLabel(category, kind)}</span>
  </span>
}

export { reportLabels, needLabels, reportEmoji }
