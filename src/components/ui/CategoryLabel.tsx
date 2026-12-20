import type { NeedCategory, ReportCategory } from '@/lib/alertaviva'
import { Activity, CloudLightning, Construction, Droplet, Flame, HandHeart, House, Mountain, Package, PawPrint, Plug, Sun, TentTree, TriangleAlert, Waves, type LucideIcon } from 'lucide-react'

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

const reportIcons: Record<ReportCategory, LucideIcon> = {
  flood: Droplet, flooded_street: Waves, river_overflow: Waves, blocked_road: Construction,
  affected_home: House, landslide: Mountain, service_interruption: Plug, affected_animals: PawPrint,
  earthquake_damage: Activity, volcanic_ash: TriangleAlert, wildfire: Flame, coastal_event: Waves,
  storm_damage: CloudLightning, drought_impact: Sun, donation_center: Package, community_shelter: TentTree, aid_service: HandHeart,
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
  const Icon = kind === 'report' ? reportIcons[category as ReportCategory] : undefined
  return <span className={`category-label ${className}`.trim()}>
    {Icon && <><Icon size={16} aria-hidden="true" />{' '}</>}
    <span>{categoryLabel(category, kind)}</span>
  </span>
}

export { reportLabels, needLabels, reportIcons }
