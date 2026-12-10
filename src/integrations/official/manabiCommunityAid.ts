import type { ManabiNewsItem } from '../news/manabi'

const tosaguaBrigade = 'https://www.manabi.gob.ec/index.php/primero-las-familias-manabitas-llegamos-con-atencion-medica-a-familias-afectadas-por-las-inundaciones-en-tosagua/'
const choneEmergency = 'https://www.eluniverso.com/comunidad/ecuador/chone-declara-emergencia-por-lluvias-e-inundaciones-de-el-nino-nota/'
const espamDelivery = 'https://www.espam.edu.ec/web/informativo/noticia.aspx?key=qmBoaJ46oInD1xb5SthzIg'
const prefecturaSanVicente = 'https://www.manabi.gob.ec/index.php/avanza-la-limpieza-de-vias-y-la-atencion-medica-en-las-zonas-mas-golpeadas-de-san-vicente/'
const vicenteAidReport = 'https://www.gestionderiesgos.gob.ec/wp-content/uploads/2026/12/Informe-de-Situacion-Lluvias-El-Nino-No-05-Canton-San-Vicente-05082026-al-09122026-12h00.pdf#page=4'
const laGredaAid = 'https://informatemanabi.com/%E2%9D%96-chone-%E2%96%AE-mas-de-30-familias-evacuadas-y-120-viviendas-afectadas-por-las-lluvias/'
const tosaguaAccess = 'https://www.eldiario.ec/centro/tosagua-comunidades-aisladas-inundadas-lluvias-09122026/'
const sanVicenteAccess = 'https://www.radiopichincha.com/varios-sectores-de-san-vicente-permanecen-incomunicados-tras-el-desbordamiento-de-quebradas/'
const elCerroRescue = 'https://www.manabi.gob.ec/index.php/prefectura-de-manabi-rescata-a-adulta-mayor-que-permanecia-aislada-tras-las-inundaciones-en-san-vicente/'

const isolatedSanVicente = [
  { id: 'san-felipe', name: 'San Felipe', latitude: -0.60491, longitude: -80.39366, node: 4150872462 },
  { id: 'san-miguel-briceno', name: 'San Miguel de Briceño', latitude: -0.53191, longitude: -80.33779, node: 4150872459 },
] as const

export const manabiCommunityAid: readonly ManabiNewsItem[] = [
  {
    id: 'el-verdum-tosagua-09-dic',
    category: 'aidGap',
    origin: 'community',
    accessLimited: true,
    title: 'El Verdum · acceso colapsado y desabastecimiento',
    summary: 'Vecinos dijeron el 9 de diciembre que el acceso llevaba colapsado desde el día 5. El punto corresponde a una referencia del sector, lejos de la cabecera de Tosagua. La situación vial actual está por confirmar.',
    canton: 'Tosagua · El Verdum',
    aidCanton: 'tosagua',
    latitude: -0.68797,
    longitude: -80.26293,
    eventDate: '2026-12-09',
    publishedAt: '2026-12-09T14:48:00-05:00',
    relevanceThrough: '2026-12-11',
    needs: ['Agua potable', 'Alimentos', 'Pañales', 'Medicinas'],
    requestedSupplies: ['water', 'food', 'diapers'],
    sources: [
      { label: 'El Diario · acceso y necesidades', url: tosaguaAccess },
      { label: 'INABIO · referencia geográfica del sector', url: 'https://bndb.sisbioecuador.bio/bndb/collections/list.php?country=Ecuador&db=1&page=106' },
    ],
  },
  {
    id: 'el-cerro-san-vicente-08-dic',
    category: 'aidGap',
    origin: 'official',
    accessLimited: true,
    title: 'El Cerro · aislamiento y evacuación aérea',
    summary: 'La Prefectura documentó un caso de aislamiento de tres días. El marcador corresponde a la comunidad y la información sobre necesidades y asistencia describe el caso atendido.',
    canton: 'San Vicente · El Cerro',
    aidCanton: 'san vicente',
    latitude: -0.57944,
    longitude: -80.3302,
    eventDate: '2026-12-08',
    publishedAt: '2026-12-08',
    needs: ['Agua, alimentos y medicamentos en el caso reportado. Los faltantes actuales del sector están por verificar.'],
    requestedSupplies: ['water', 'food'],
    aidReceived: [{ date: '2026-12-08', detail: 'La Prefectura publicó que una persona fue evacuada en helicóptero a un alojamiento temporal en El Tillal y recibió atención médica.', source: { label: 'Prefectura · evacuación en El Cerro', url: elCerroRescue } }],
    sources: [
      { label: 'Prefectura · parte de la operación', url: elCerroRescue },
      { label: 'Ubicación comunitaria · OpenStreetMap', url: 'https://www.openstreetmap.org/node/4150925191' },
    ],
  },
  ...isolatedSanVicente.map<ManabiNewsItem>(({ id, name, latitude, longitude, node }) => ({
    id: `${id}-aislamiento-07-dic`,
    category: 'aidGap',
    origin: 'community',
    accessLimited: true,
    title: `${name} · aislamiento reportado`,
    summary: 'El 7 de diciembre, Radio Pichincha incluyó al recinto entre los sectores con acceso interrumpido y recogió reportes de escasez de agua y alimentos en las comunidades aisladas. Sin inventario por recinto ni confirmación del estado actual del acceso.',
    canton: `San Vicente · ${name}`,
    aidCanton: 'san vicente',
    latitude,
    longitude,
    eventDate: '2026-12-07',
    publishedAt: '2026-12-07',
    relevanceThrough: '2026-12-10',
    needs: ['Restablecer el acceso', 'Agua potable y alimentos reportados para los sectores aislados'],
    requestedSupplies: ['water', 'food'],
    sources: [
      { label: 'Radio Pichincha · recintos incomunicados', url: sanVicenteAccess },
      { label: 'Ubicación comunitaria · OpenStreetMap', url: `https://www.openstreetmap.org/node/${node}` },
    ],
  })),
  {
    id: 'san-antonio-chone-agua-03-dic',
    category: 'aidGap',
    origin: 'official',
    title: 'San Antonio de Chone · abastecimiento de agua',
    summary: 'El 3 de diciembre, el COE de Chone priorizó el envío de tanqueros a zonas sin agua segura, incluida la parroquia San Antonio. La entrega posterior de la ESPAM es un registro parcial de asistencia.',
    canton: 'Chone · San Antonio',
    aidCanton: 'chone',
    latitude: -0.70494,
    longitude: -80.16586,
    eventDate: '2026-12-03',
    publishedAt: '2026-12-09',
    relevanceThrough: '2026-12-11',
    needs: ['Agua segura para consumo'],
    requestedSupplies: ['water'],
    aidReceived: [{ date: '2026-12-08', detail: 'La ESPAM incluyó a San Antonio en su jornada de entrega de almuerzos, agua, víveres y kits de higiene. El balance de la jornada cubre varios sectores y no desglosa cantidades para San Antonio.', source: { label: 'ESPAM · jornada de entrega', url: espamDelivery } }],
    sources: [
      { label: 'El Universo · medidas del COE de Chone', url: choneEmergency },
      { label: 'Ubicación parroquial · OpenStreetMap', url: 'https://www.openstreetmap.org/node/249598907' },
    ],
    media: [{ label: 'Foto del GAD Chone en El Universo', url: choneEmergency }],
  },
  {
    id: 'la-greda-chone-ayuda-09-dic',
    category: 'aidGap',
    origin: 'community',
    title: 'La Greda · solicitud de ayuda tras nuevos desbordes',
    summary: 'El 2 de diciembre se reportaron gestiones para conseguir kits básicos en La Greda y La Segua. El 9 de diciembre, habitantes de La Greda pidieron ayuda de nuevo tras otro desbordamiento.',
    canton: 'Chone · San Antonio, La Greda',
    latitude: -0.69739,
    longitude: -80.18250,
    eventDate: '2026-12-09',
    publishedAt: '2026-12-09',
    relevanceThrough: '2026-12-11',
    needs: ['Kits de artículos de primera necesidad. Las fuentes no detallan las cantidades ni los insumos pendientes.'],
    aidReceived: [{ date: '2026-12-03', detail: 'El reporte municipal citado por Infórmate Manabí documenta brigadas médicas y entrega de medicamentos en La Greda y San Pablo. Las cifras son conjuntas.', source: { label: 'Infórmate Manabí · brigadas municipales', url: laGredaAid } }],
    sources: [
      { label: 'El Diario · gestión de kits para La Greda y La Segua', url: 'https://www.eldiario.ec/manabi/lluvias-en-chone-dejan-110-viviendas-afectadas-por-inundaciones-02122026/' },
      { label: 'El Diario · petición del 9 de diciembre', url: 'https://eldiario.ec/manabi/emergencia-en-manabi-chone-tosagua-y-rocafuerte-amanecen-con-varias-emergenca-tras-intensa-lluvia-09122026/' },
      { label: 'Ubicación de La Greda · OpenStreetMap', url: 'https://www.openstreetmap.org/node/1184192304' },
    ],
  },
  {
    id: 'la-propicia-tosagua-asistencia-07-dic',
    category: 'aidGap',
    origin: 'official',
    title: 'La Propicia · atención de salud tras la inundación',
    summary: 'La Prefectura documentó la necesidad de atención de salud entre familias afectadas por la inundación. El comunicado publica el alcance de la brigada y de los kits entregados en la comunidad.',
    canton: 'Tosagua · Bachillero, La Propicia',
    aidCanton: 'tosagua',
    latitude: -0.76506,
    longitude: -80.22396,
    eventDate: '2026-12-07',
    publishedAt: '2026-12-07',
    needs: ['Atención médica para familias afectadas por las inundaciones'],
    aidReceived: [{ date: '2026-12-07', detail: 'Una brigada médica se desplazó para atender a 100 familias afectadas. Diez familias recibieron kits de ayuda humanitaria, cuyo contenido no se detalla.', source: { label: 'Prefectura · brigada de La Propicia', url: tosaguaBrigade } }],
    sources: [{ label: 'Ubicación de La Propicia · OpenStreetMap', url: 'https://www.openstreetmap.org/node/4141200945' }],
    media: [{ label: 'Fotos de la jornada · Prefectura de Manabí', url: tosaguaBrigade }],
  },
  {
    id: 'el-balsamo-san-vicente-asistencia-09-dic',
    category: 'aidGap',
    origin: 'official',
    title: 'El Bálsamo · asistencia humanitaria registrada',
    summary: 'La Prefectura incluyó El Bálsamo entre los sectores priorizados por problemas de acceso tras el aluvión. El marcador es una referencia de la comunidad.',
    canton: 'San Vicente · El Bálsamo',
    latitude: -0.58881,
    longitude: -80.33854,
    eventDate: '2026-12-05',
    publishedAt: '2026-12-09',
    needs: ['Acceso para asistencia. Los reportes no publican un listado de insumos pendientes por comunidad.'],
    aidReceived: [{ date: '2026-12-09', detail: 'El corte del 9 de diciembre a las 12:00 registra entrega de asistencia a familias de Bálsamos y Tres Ceibos, sin fecha de entrega ni desglose de artículos por sector.', source: { label: 'SNGR · SitRep cantonal, página 4', url: vicenteAidReport } }],
    sources: [
      { label: 'Prefectura · sectores priorizados', url: 'https://www.manabi.gob.ec/index.php/coe-provincial-activa-respuesta-interinstitucional-ante-la-emergencia-en-san-vicente/' },
      { label: 'Ubicación de El Bálsamo · OpenStreetMap', url: 'https://www.openstreetmap.org/node/4150925190' },
    ],
  },
]

export const elTillalMedicalAid = {
  date: '2026-12-08',
  detail: 'La Prefectura informó que una brigada médica atendió a familias damnificadas en El Tillal. El reporte no detalla cuántas familias fueron atendidas en ese sector.',
  source: { label: 'Prefectura · atención en El Tillal', url: prefecturaSanVicente },
} as const
