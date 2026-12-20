import { searchText } from '../ecuador'
import { censusManabiCantons } from './population'

export type ManabiCantonName = typeof censusManabiCantons[number][0]
export const manabiCantonNames = censusManabiCantons.map(([name]) => name)
export const manabiCantonSource = 'https://geoportal.eeq.com.ec/arcgis/rest/services/WEBGIS/Visor_cartografia/MapServer/29'

const cantonByName = new Map(manabiCantonNames.map(name => [searchText(name), name]))
const aliases = new Map<string, ManabiCantonName>([
  ['bahia de caraquez', 'Sucre'], ['charapoto', 'Sucre'], ['canoa', 'San Vicente'],
  ['machalilla', 'Puerto López'], ['ayampe', 'Puerto López'], ['bolivar de manabi', 'Bolívar'],
])

export function findManabiCanton(value: string | null) {
  return value ? cantonByName.get(searchText(value)) : undefined
}

export function matchesManabiCanton(canton: ManabiCantonName, label: string, province: string) {
  if (searchText(province) !== 'manabi') return false
  return label.split('·', 1)[0].split(/[–—]/).some(place => {
    const key = searchText(place)
    return (cantonByName.get(key) ?? aliases.get(key)) === canton
  })
}
