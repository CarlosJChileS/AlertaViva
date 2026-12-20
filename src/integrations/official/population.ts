import { searchText, type Province } from '../ecuador'

export const censusViewer = 'https://geo.cepal.org/censo-ecuador/'
export const censusNationalSource = 'https://www.censoecuador.gob.ec/wp-content/uploads/2023/09/InfoNacionalDatos.pdf#page=1'
export const censusManabiSource = 'https://www.censoecuador.gob.ec/wp-content/uploads/2024/01/Info_Manabi.pdf#page=1'
export const censusBoundariesWms = 'https://idgn.ecuadorencifras.gob.ec/server/services/Cartografia_Censal_WMS_2022/MapServer/WMSServer'
export const censusNationalPopulation = 16938986

export const censusProvincePopulation: Readonly<Record<Province['name'], number>> = {
  Azuay: 801609,
  Bolívar: 199078,
  Cañar: 227578,
  Carchi: 172828,
  Chimborazo: 471933,
  Cotopaxi: 470210,
  'El Oro': 714592,
  Esmeraldas: 553900,
  Galápagos: 28583,
  Guayas: 4391923,
  Imbabura: 469879,
  Loja: 485421,
  'Los Ríos': 898652,
  Manabí: 1592840,
  'Morona Santiago': 192508,
  Napo: 131675,
  Orellana: 182166,
  Pastaza: 111915,
  Pichincha: 3089473,
  'Santa Elena': 385735,
  'Santo Domingo de los Tsáchilas': 492969,
  Sucumbíos: 199014,
  Tungurahua: 563532,
  'Zamora Chinchipe': 110973,
}

export const censusManabiCantons = [
  ['24 de Mayo', 31473], ['Bolívar', 41827], ['Chone', 128166], ['El Carmen', 120936],
  ['Flavio Alfaro', 26415], ['Jama', 16588], ['Jaramijó', 29759], ['Jipijapa', 78117],
  ['Junín', 22324], ['Manta', 271145], ['Montecristi', 99937], ['Olmedo', 10090],
  ['Paján', 41879], ['Pedernales', 70408], ['Pichincha', 30380], ['Portoviejo', 322925],
  ['Puerto López', 25630], ['Rocafuerte', 42688], ['San Vicente', 24997], ['Santa Ana', 51462],
  ['Sucre', 62841], ['Tosagua', 42853],
] as const

const numberFormat = new Intl.NumberFormat('es-EC', { useGrouping: 'always' })
export const formatPopulation = (value: number) => numberFormat.format(value)

export function manabiCantonPopulation(name: string) {
  return censusManabiCantons.find(([canton]) => searchText(canton) === searchText(name))?.[1]
}
