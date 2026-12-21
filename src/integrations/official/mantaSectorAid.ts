import type { ManabiNewsItem } from '../news/manabi'
import type { AidSupply } from './aidConnections'

const eventDate = '2026-12-20'
const source = { label: 'Ayuda Manta · avisos comunitarios', url: 'https://ayuda-manta.vercel.app/' }
const labels = {
  comida: 'Alimentos',
  agua: 'Agua',
  colchones: 'Colchones',
  ropa: 'Ropa',
  limpieza: 'Insumos o apoyo de limpieza',
  medicinas: 'Medicinas',
} as const
type Supply = keyof typeof labels
const acopioSupply: Partial<Record<Supply, AidSupply>> = {
  comida: 'food', agua: 'water', colchones: 'mattresses', ropa: 'clothing',
}

type Sector = {
  id: string
  place: string
  latitude: number
  longitude: number
  hour: string
  needs: readonly Supply[]
  received?: readonly Supply[]
  access?: string
  extraNeeds?: readonly string[]
}

// Public street and neighborhood names only. Points represent sectors, not homes.
const sectors: readonly Sector[] = [
  {
    id: '4-noviembre', place: '4 de Noviembre · zona baja', latitude: -0.957, longitude: -80.725,
    hour: '12:03', needs: ['agua', 'colchones', 'ropa', 'limpieza', 'medicinas'],
    access: 'Un testimonio vecinal describe agua, lodo y dificultades de acceso en la zona baja. Otro pedido compartido por el canal Noticias Manta el 20 de diciembre reporta pérdidas en un hogar con una persona mayor y solicita artículos de aseo, medicamentos y colchonetas. La vigencia de esa solicitud y las entregas al hogar están por confirmar. El marcador ubica el barrio de forma aproximada.',
    extraNeeds: ['Artículos de aseo personal, medicamentos y colchonetas para un hogar afectado', 'Maquinaria y volquetas para retirar lodo, según el testimonio vecinal'],
  },
  { id: 'mirador', place: 'El Mirador · calle 1', latitude: -0.956, longitude: -80.723, hour: '12:15',
    needs: ['agua', 'colchones', 'limpieza'], received: ['comida'] },
  { id: 'interbarrial', place: 'Vía Interbarrial · 5 de Junio', latitude: -0.958, longitude: -80.728, hour: '00:06',
    needs: ['limpieza', 'medicinas'] },
  { id: '15-septiembre-calle-4', place: '15 de Septiembre · calle 4', latitude: -0.960, longitude: -80.729, hour: '08:58',
    needs: ['comida', 'agua', 'limpieza'] },
  { id: '15-septiembre-avenida-31', place: '15 de Septiembre · avenida 31', latitude: -0.960, longitude: -80.730, hour: '11:30',
    needs: ['agua', 'limpieza'], received: ['comida'] },
  { id: 'agustin-intriago', place: 'Barrio Agustín Intriago', latitude: -0.998, longitude: -80.761, hour: '11:23',
    needs: ['comida', 'agua', 'colchones', 'ropa', 'limpieza', 'medicinas'] },
  { id: 'nueva-comunidad-rio-manta', place: 'Nueva Comunidad Río Manta · vía San Juan', latitude: -0.967, longitude: -80.734, hour: '11:43',
    needs: ['limpieza', 'medicinas'], received: ['comida', 'agua', 'colchones', 'ropa'] },
  {
    id: 'tarqui-calle-114', place: 'Tarqui · calle 114', latitude: -0.959, longitude: -80.709,
    hour: '14:54', needs: ['agua', 'colchones', 'ropa', 'comida', 'limpieza', 'medicinas'],
  },
  {
    id: 'interbarrial-riveras-rio', place: 'Vía Interbarrial · Riveras del Río', latitude: -0.962, longitude: -80.727,
    hour: '13:57', needs: ['limpieza', 'medicinas', 'agua'], received: ['comida', 'ropa'],
  },
  {
    id: 'nueva-comunidad-avenida-cultura', place: 'Av. de la Cultura · Nueva Comunidad Río Manta', latitude: -0.964, longitude: -80.735,
    hour: '15:29', needs: ['comida', 'agua', 'colchones', 'medicinas', 'limpieza', 'ropa'],
  },
  { id: 'riveras-rio', place: 'Riveras del Río · calle 3', latitude: -0.961, longitude: -80.728, hour: '11:40',
    needs: [], received: ['ropa', 'limpieza', 'medicinas'] },
]

export const mantaSectorAid: readonly ManabiNewsItem[] = sectors.map(sector => ({
  id: `manta-ayuda-${sector.id}-2026-12-20`,
  title: `${sector.place} · ${sector.needs.length ? 'necesidades reportadas' : 'ayuda reportada'}`,
  summary: sector.access ?? 'Aviso de Ayuda Manta. El punto ubica el sector de manera aproximada. Confirma si el aviso sigue vigente antes de coordinar una entrega.',
  category: sector.needs.length ? 'aidGap' : 'other',
  origin: 'community',
  canton: `Manta · ${sector.place}`,
  province: 'Manabí',
  aidCanton: 'manta',
  latitude: sector.latitude,
  longitude: sector.longitude,
  accessLimited: Boolean(sector.access),
  eventDate,
  publishedAt: `${eventDate}T${sector.hour}:00-05:00`,
  relevanceThrough: eventDate,
  needs: [...sector.needs.map(item => labels[item]), ...(sector.extraNeeds ?? [])],
  requestedSupplies: sector.needs.flatMap(item => acopioSupply[item] ? [acopioSupply[item]] : []),
  aidReceived: sector.received?.length ? [{
    date: eventDate,
    detail: `Vecinos reportaron la llegada de ${sector.received.map(item => labels[item].toLowerCase()).join(', ')}. Cantidades y cobertura por confirmar.`,
    source,
  }] : undefined,
  sources: sector.access ? [
    source,
    { label: 'El Universo · afectación documentada en el barrio', url: 'https://www.eluniverso.com/comunidad/ecuador/manta-despues-de-las-inundaciones-casas-destruidas-y-barrios-afectados-nota/' },
    { label: 'Primicias · afectaciones en 4 de Noviembre y Manta', url: 'https://www.primicias.ec/sociedad/lluvia-manta-desbordamiento-rio-burro-inundaciones-manabi-fenomeno-elnino-139773/' },
    { label: 'Gestión de Riesgos · inundaciones reportadas el 18 de diciembre en el sector', url: 'https://www.gestionderiesgos.gob.ec/wp-content/uploads/2026/12/SitRep_No_153_Lluvias_29082026_al_18122026_16h00.pdf#page=14' },
  ] : [source],
}))
