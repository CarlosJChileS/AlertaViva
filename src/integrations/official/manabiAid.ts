import type { SourceMediaLink } from '@/components/media/SourceMedia'
import type { AidSupply } from './aidConnections'

const nationalReport = 'https://www.gestionderiesgos.gob.ec/wp-content/uploads/2026/12/SitRep_No_135_Lluvias_29082026_al_09122026_17h00-rv.pdf'
const donationReport = 'https://www.primicias.ec/sociedad/san-vicente-manabi-centros-acopio-donativos-afectados-damnificados-inundaciones-fenomeno-elnino-138808/'

export const manabiAidSourcesReviewedOn = '2026-12-10'

type ManabiAidPoint = {
  id: string
  kind: 'shelter' | 'donation'
  name: string
  location: string
  latitude: number
  longitude: number
  reportedOn: string
  detail: string
  acceptedItems?: readonly string[]
  supplies?: readonly AidSupply[]
  recipientCanton?: string
  receptionThrough?: string
  media?: readonly SourceMediaLink[]
  sources: ReadonlyArray<{ label: string; url: string }>
}

export const manabiAidPoints: readonly ManabiAidPoint[] = [
  {
    id: 'san-vicente-market',
    kind: 'shelter',
    name: 'Mercado Municipal de San Vicente',
    location: 'San Vicente',
    latitude: -0.5911,
    longitude: -80.4094,
    reportedOn: '2026-12-09',
    detail: 'La SNGR informó que el mercado funcionaba como alojamiento temporal. La Prefectura también reportó atención médica, social y humanitaria en el recinto. El punto es una referencia aproximada, no una entrada verificada.',
    media: [{ label: 'Foto del Mercado Municipal · El Universo, Francisco Verni Peralta', url: 'https://www.eluniverso.com/comunidad/ecuador/mas-de-690-personas-permanecen-en-alojamientos-temporales-de-guayas-y-manabi-por-las-lluvias-nota/' }],
    sources: [
      { label: 'Informe de situación de la SNGR', url: nationalReport },
      { label: 'Prefectura de Manabí', url: 'https://www.manabi.gob.ec/index.php/coe-provincial-activa-respuesta-interinstitucional-ante-la-emergencia-en-san-vicente/' },
      { label: 'Ubicación del mercado · CoST Ecuador', url: 'https://costecuador.org/project-single/125501/OCDS' },
    ],
  },
  {
    id: 'puce-bahia',
    kind: 'shelter',
    name: 'PUCE, campus Bahía de Caráquez',
    location: 'Sucre · km 8 de la vía a Tosagua',
    latitude: -0.65583,
    longitude: -80.39528,
    reportedOn: '2026-12-09',
    detail: 'Se informó la habilitación de alojamiento temporal para familias afectadas en San Vicente. El marcador es una referencia aproximada del campus.',
    media: [{ label: 'Foto del albergue habilitado · SNGR vía Metro Ecuador', url: 'https://www.metroecuador.com.ec/noticias/2026/12/09/habilitan-segundo-albergue-para-120-familias-afectadas-por-las-inundaciones-en-san-vicente/' }],
    sources: [
      { label: 'El Universo · habilitación del albergue', url: 'https://www.eluniverso.com/comunidad/ecuador/san-vicente-habilitan-albergue-para-120-familias-afectadas-nota/' },
      { label: 'Dirección del campus · PUCE', url: 'https://www.puce.edu.ec/intranet/documentos/Guia-Telefonica-PUCE.pdf#page=39' },
      { label: 'Referencia geográfica del campus · EPN', url: 'https://bibdigital.epn.edu.ec/bitstream/15000/6704/1/CD-5098.pdf#page=55' },
    ],
  },
  {
    id: 'montecristi-catequesis',
    kind: 'shelter',
    name: 'Sala de Catequesis de la Santísima Trinidad',
    location: 'Montecristi · Leónidas Proaño',
    latitude: -0.99923,
    longitude: -80.69668,
    reportedOn: '2026-12-09',
    detail: 'La SNGR registró el alojamiento temporal. El marcador señala la iglesia asociada como referencia para la sala.',
    media: [{ label: 'Reportaje sobre las familias alojadas en Montecristi · El Universo', url: 'https://www.eluniverso.com/comunidad/ecuador/isabel-garcia-vota-desde-un-albergue-en-montecristi-nota/' }],
    sources: [
      { label: 'Informe de situación de la SNGR', url: nationalReport },
      { label: 'Ubicación de la iglesia · OpenStreetMap', url: 'https://www.openstreetmap.org/node/8665935771' },
    ],
  },
  {
    id: 'prefectura-portoviejo',
    kind: 'donation',
    name: 'Centro de acopio de la Prefectura de Manabí',
    location: 'Portoviejo · planta baja del edificio Nilton Díaz',
    latitude: -1.05216,
    longitude: -80.45613,
    reportedOn: '2026-12-08',
    detail: 'La Prefectura publicó la recepción de donaciones para familias afectadas. La convocatoria consultada no especifica fecha de cierre.',
    acceptedItems: ['Agua para consumo humano', 'Alimentos no perecibles, enlatados y arroz', 'Ropa limpia y en buen estado'],
    supplies: ['water', 'food', 'clothing'],
    recipientCanton: 'san vicente',
    media: [{ label: 'Convocatoria de la Prefectura · Instagram', url: 'https://www.instagram.com/p/Dgk6kbpt9UR/', preview: 'post' }],
    sources: [
      { label: 'Publicación de la Prefectura · Instagram', url: 'https://www.instagram.com/p/Dgk6kbpt9UR/' },
      { label: 'Primicias · centros de acopio', url: donationReport },
    ],
  },
  {
    id: 'camara-comercio-manta',
    kind: 'donation',
    name: 'Cámara de Comercio de Manta',
    location: 'Manta · avenida 2 entre calles 10 y 11, frente al Parque Central',
    latitude: -0.94711,
    longitude: -80.72238,
    reportedOn: '2026-12-08',
    detail: 'Campaña de donación anunciada del 7 al 11 de diciembre de 2026, de 08:30 a 17:00.',
    receptionThrough: '2026-12-11',
    acceptedItems: ['Agua', 'Alimentos no perecibles', 'Ropa en buen estado', 'Artículos de primera necesidad'],
    supplies: ['water', 'food', 'clothing'],
    recipientCanton: 'san vicente',
    media: [{ label: 'Convocatoria de la Cámara de Comercio · Instagram', url: 'https://www.instagram.com/p/DglJl5QxCdg/', preview: 'post' }],
    sources: [
      { label: 'Convocatoria de la Cámara de Comercio · Instagram', url: 'https://www.instagram.com/p/DglJl5QxCdg/' },
      { label: 'Primicias · calendario de la campaña', url: donationReport },
      { label: 'Ubicación de la cámara · OpenStreetMap', url: 'https://www.openstreetmap.org/node/12107076079' },
    ],
  },
  {
    id: 'social-project-frigo-romero',
    kind: 'donation',
    name: 'The Social Project · Frigo Romero',
    location: 'Portoviejo · frente al ECU 911, vía a Santa Ana',
    latitude: -1.071348,
    longitude: -80.446119,
    reportedOn: '2026-12-08',
    detail: 'Punto publicado para la campaña de ayuda a San Vicente. La organización anunció la recepción de colchones. Confirma la aceptación y el horario antes de llevar donaciones voluminosas.',
    acceptedItems: ['Colchones', 'Agua y alimentos no perecibles', 'Insumos de limpieza e higiene', 'Ropa en buen estado', 'Alimento para mascotas'],
    supplies: ['mattresses', 'water', 'food', 'hygiene', 'clothing', 'animal_aid'],
    recipientCanton: 'san vicente',
    media: [{ label: 'Reportaje sobre la campaña de The Social Project · Expedientes', url: 'https://expedientes.ec/ciudadanos-familias-y-negocios-de-guayaquil-impulsan-colectas-para-los-damnificados-por-las-inundaciones-en-san-vicente/' }],
    sources: [
      { label: 'Primicias · convocatoria y puntos de The Social Project', url: donationReport },
      { label: 'Ubicación de Frigo Romero · Yandex Maps', url: 'https://yandex.com/maps/org/203838242107/' },
    ],
  },
  {
    id: 'cce-portoviejo-sucre',
    kind: 'donation',
    name: 'Casa de la Cultura · sede de la calle Sucre',
    location: 'Portoviejo · Sucre y García Moreno',
    latitude: -1.05975,
    longitude: -80.45429,
    reportedOn: '2026-12-08',
    detail: 'Punto de acopio anunciado por el núcleo de Manabí para las familias y los animales afectados por las lluvias.',
    acceptedItems: ['Agua embotellada y alimentos no perecibles', 'Artículos de higiene personal y pañales', 'Ropa y cobijas en buen estado', 'Productos de limpieza', 'Alimentos para animales'],
    supplies: ['water', 'food', 'diapers', 'hygiene', 'clothing', 'animal_aid'],
    media: [{ label: 'Convocatoria de la Casa de la Cultura · Instagram', url: 'https://www.instagram.com/p/DgnaNSCIHVP/', preview: 'post' }],
    sources: [
      { label: 'Convocatoria de la Casa de la Cultura · Instagram', url: 'https://www.instagram.com/p/DgnaNSCIHVP/' },
      { label: 'Primicias · centros de acopio', url: donationReport },
      { label: 'Referencia de ubicación de la sede', url: 'https://ecuador.worldplaces.me/es/places-in-portoviejo/54332181-casa-de-la-cultura-de-manabi.html' },
    ],
  },
  {
    id: 'eloy-alfaro-bahia-acopio',
    kind: 'donation',
    name: 'Unidad Educativa Eloy Alfaro',
    location: 'Sucre · Bahía de Caráquez, Salinas y Marañón',
    latitude: -0.599528,
    longitude: -80.425918,
    reportedOn: '2026-12-08',
    detail: 'Primicias registró un punto de acopio del Ministerio de Educación en el plantel. El anuncio consultado no especifica la lista de insumos ni el horario de recepción.',
    media: [{ label: 'Anuncio del Ministerio de Educación · X', url: 'https://x.com/Educacion_Ec/status/2129384996297232521' }],
    sources: [
      { label: 'Primicias · centro de acopio del Ministerio de Educación', url: donationReport },
      { label: 'Ubicación del plantel · Escuelas Ecuador', url: 'https://mail.escuelasecuador.com/manabi/sucre/eloy-alfaro-13H03404' },
    ],
  },
] as const
