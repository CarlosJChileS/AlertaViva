import type { ManabiNewsItem } from '../news/manabi'

const tosaguaBrigade = 'https://www.manabi.gob.ec/index.php/primero-las-familias-manabitas-llegamos-con-atencion-medica-a-familias-afectadas-por-las-inundaciones-en-tosagua/'
const choneEmergency = 'https://www.eluniverso.com/comunidad/ecuador/chone-declara-emergencia-por-lluvias-e-inundaciones-de-el-nino-nota/'
const espamDelivery = 'https://www.espam.edu.ec/web/informativo/noticia.aspx?key=qmBoaJ46oInD1xb5SthzIg'
const prefecturaSanVicente = 'https://www.manabi.gob.ec/index.php/avanza-la-limpieza-de-vias-y-la-atencion-medica-en-las-zonas-mas-golpeadas-de-san-vicente/'
const vicenteAidReport = 'https://www.gestionderiesgos.gob.ec/wp-content/uploads/2026/12/Informe-de-Situacion-Lluvias-El-Nino-No-05-Canton-San-Vicente-05082026-al-09122026-12h00.pdf#page=4'
const laGredaAid = 'https://informatemanabi.com/%E2%9D%96-chone-%E2%96%AE-mas-de-30-familias-evacuadas-y-120-viviendas-afectadas-por-las-lluvias/'

export const manabiCommunityAid: readonly ManabiNewsItem[] = [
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
