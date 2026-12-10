import type { ManabiNewsItem } from '../news/manabi'
import { manabiAidPoints } from './manabiAid'

export const aidSupplyLabels = {
  water: 'Agua',
  mattresses: 'Colchones',
  diapers: 'Pañales',
  food: 'Alimentos no perecibles',
  clothing: 'Ropa en buen estado',
  hygiene: 'Insumos de higiene personal',
  animal_aid: 'Alimento para animales',
} as const

export type AidSupply = keyof typeof aidSupplyLabels

const localCalendar = new Intl.DateTimeFormat('sv-SE', { dateStyle: 'short', timeZone: 'America/Guayaquil' })

export function findAidConnections(need: ManabiNewsItem) {
  const today = localCalendar.format(new Date())
  return manabiAidPoints.flatMap(point => {
    if (point.kind !== 'donation' || (point.receptionThrough && point.receptionThrough < today)) return []
    if (point.recipientCanton && point.recipientCanton !== need.aidCanton) return []
    const supplies = point.supplies?.filter(supply => need.requestedSupplies?.includes(supply))
    return supplies?.length ? [{ point, supplies }] : []
  })
}
