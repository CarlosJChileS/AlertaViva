import type { SourceMediaLink } from '@/components/media/SourceMedia'
import type { AidSupply } from '../official/aidConnections'

export type ManabiNewsCategory = 'rain' | 'bridge' | 'road' | 'flood' | 'overflow' | 'landslide' | 'river' | 'watch' | 'aidGap' | 'service' | 'coast' | 'earthquake' | 'volcanic' | 'wildfire' | 'tsunami' | 'storm' | 'drought' | 'other'

export type ManabiNewsItem = {
  id: string
  title: string
  summary: string
  category: ManabiNewsCategory
  canton: string
  province?: string
  latitude: number
  longitude: number
  eventDate: string
  publishedAt: string
  /** Recheck or remove after this date; this does not imply that an incident remains active. */
  relevanceThrough?: string
  /** GeoJSON LineString only for a source-identified asset; coordinates use [longitude, latitude]. */
  geometry?: { type: 'LineString'; coordinates: ReadonlyArray<readonly [longitude: number, latitude: number]> }
  geometryNote?: string
  origin?: 'official' | 'community' | 'request'
  reviewed?: boolean
  media?: readonly SourceMediaLink[]
  needs?: readonly string[]
  aidReceived?: readonly { date: string; detail: string; source: { label: string; url: string } }[]
  requestedSupplies?: readonly AidSupply[]
  accessLimited?: boolean
  aidCanton?: string
  sources: Array<{ label: string; url: string }>
}

const december18Report = 'https://www.gestionderiesgos.gob.ec/wp-content/uploads/2026/12/SitRep_No_153_Lluvias_29082026_al_18122026_16h00.pdf'
const tosaguaAid = {
  label: 'Prefectura de Manabí · entrega en El Tambo',
  url: 'https://www.manabi.gob.ec/index.php/tosagua-recibe-kits-de-ayuda-humanitaria-y-atencion-medica-ante-la-emergencia-por-las-lluvias/',
}
const mantaFoodAid = {
  label: 'El Universo · entrega de alimentos en el barrio 8 de Enero',
  url: 'https://www.eluniverso.com/comunidad/ecuador/gobierno-distribuye-alimentos-a-afectados-por-inundaciones-en-manta-nota/',
}

/**
 * Verified news reports and situation updates for Manabí.
 * Coordinates are approximate locality markers, not incident boundaries or safe routes.
 * No source supplies a trusted road-segment line. The Alcatraz bridge item alone includes its
 * independently mapped bridge-asset outline, which does not represent damage extent or closure.
 */
export const manabiNews: readonly ManabiNewsItem[] = [
  {
    id: 'manta-miraflores-inundacion-2026-12-18',
    title: 'Miraflores · inundación reportada',
    summary: 'Gestión de Riesgos incluyó a Miraflores entre los sectores inundados el 18 de diciembre. El punto ubica el barrio de forma aproximada. El informe no detalla entregas ni necesidades pendientes para este barrio.',
    category: 'flood', origin: 'official', canton: 'Manta · Miraflores', province: 'Manabí',
    latitude: -0.95665, longitude: -80.71925, eventDate: '2026-12-18', publishedAt: '2026-12-18',
    sources: [
      { label: 'Gestión de Riesgos · SitRep 153, página 14', url: `${december18Report}#page=14` },
      { label: 'Ubicación del barrio · OpenStreetMap/Mapcarta', url: 'https://mapcarta.com/es/19836700' },
    ],
  },
  {
    id: 'manta-azul-inundacion-2026-12-18',
    title: 'Manta Azul · inundación reportada',
    summary: 'Ecuavisa reportó calles inundadas en Manta Azul durante la tormenta del 18 de diciembre. El punto ubica la urbanización de forma aproximada. El estado actual de las calles y las necesidades de ayuda siguen por confirmar.',
    category: 'flood', canton: 'Manta · Manta Azul', province: 'Manabí',
    latitude: -0.96126, longitude: -80.76627, eventDate: '2026-12-18', publishedAt: '2026-12-18',
    sources: [
      { label: 'Ecuavisa · afectaciones por las lluvias en Manta', url: 'https://www.ecuavisa.com/ecuador/lluvias-en-manta-desbordan-dos-rios-y-abren-un-socavon-en-barbasquillo-20261218-0020.html' },
      { label: 'Ubicación de la urbanización · OpenStreetMap/Mapcarta', url: 'https://mapcarta.com/es/N6775616955' },
    ],
  },
  {
    id: 'manta-rescate-animales-2026-12-18',
    title: 'Rescate de mascotas tras las inundaciones en Manta y San Vicente',
    summary: 'Teleamazonas documentó evacuaciones de perros de un albergue de Manta y rescates ciudadanos en sectores inundados. El marcador sitúa Manta como referencia general. El reportaje recoge testimonios de redes y no establece un balance provincial de mascotas afectadas.',
    category: 'other',
    canton: 'Manta',
    latitude: -0.95379,
    longitude: -80.727,
    eventDate: '2026-12-18',
    publishedAt: '2026-12-19T13:03:00-05:00',
    media: [{ label: 'Fotos y videos del rescate · Teleamazonas', url: 'https://imagenes.teleamazonas.com/actualidad/noticias/ecuador/inundaciones-manabi-rescate-perros-albergue-manta-136404/' }],
    sources: [
      { label: 'Teleamazonas · Rescate y evacuación de mascotas', url: 'https://imagenes.teleamazonas.com/actualidad/noticias/ecuador/inundaciones-manabi-rescate-perros-albergue-manta-136404/' },
      { label: 'Gestión de Riesgos · SitRep 153 sobre las inundaciones', url: december18Report },
    ],
  },
  {
    id: 'san-vicente-animales-primer-aluvion-2026-12-05',
    title: 'Fundaciones rescataron perros y gatos tras el aluvión de San Vicente',
    summary: 'El Perro Feliz y Lucky Bienestar Animal documentaron rescates tras el aluvión del 5 de diciembre. Sus pedidos incluyeron alimento, toallas, cobijas y jaulas transportadoras. Las entregas y necesidades vigentes requieren coordinación. El marcador corresponde a la cabecera cantonal.',
    category: 'other',
    canton: 'San Vicente',
    latitude: -0.58963,
    longitude: -80.4089,
    eventDate: '2026-12-05',
    publishedAt: '2026-12-07',
    media: [{ label: 'Fotografías del rescate · Vistazo', url: 'https://www.vistazo.com/tendencias/mascotas/2026-12-07-otras-victimas-san-vicente-decenas-mascotas-quedaron-atrapadas-enfermas-solas-sin-comida-manabi-AG11356754' }],
    sources: [
      { label: 'Extra · Respuesta de El Perro Feliz', url: 'https://www.extra.ec/noticia/ecuador/inundaciones-san-vicente-animales-tambien-esperan-rescatados-170020.html' },
      { label: 'Vistazo · Trabajo de Lucky Bienestar Animal', url: 'https://www.vistazo.com/tendencias/mascotas/2026-12-07-otras-victimas-san-vicente-decenas-mascotas-quedaron-atrapadas-enfermas-solas-sin-comida-manabi-AG11356754' },
      { label: 'Gestión de Riesgos · SitRep 13 de San Vicente', url: 'https://www.gestionderiesgos.gob.ec/wp-content/uploads/2026/12/Informe-de-Situacion-Lluvias-El-Nino-No-13-Canton-San-Vicente-05082026-al-17122026-16h00-.pdf' },
    ],
  },
  {
    id: 'manta-ocho-enero-alimentos-2026-12-19',
    title: 'Alimentos entregados a familias del barrio 8 de Enero',
    summary: 'Gestión de Riesgos informó la distribución de asistencia alimentaria en el barrio tras la inundación. El marcador usa el sector comercial Nuevo Tarqui como referencia cercana al barrio. La publicación no detalla la cobertura por vivienda.',
    category: 'other',
    origin: 'official',
    canton: 'Manta',
    latitude: -0.95379,
    longitude: -80.72289,
    eventDate: '2026-12-18',
    publishedAt: '2026-12-19T06:39:00-05:00',
    aidReceived: [{ date: '2026-12-18', detail: 'Distribución de asistencia alimentaria a familias afectadas.', source: mantaFoodAid }],
    media: [{ label: 'Foto de la entrega · El Universo', url: mantaFoodAid.url,
      imageUrl: 'https://www.eluniverso.com/resizer/v2/YOSXBIV3XZFQTOESNJFQENTNRA.jpg?auth=7888f7049092111d7ebbceb700871dbc395be6a44dc9818e8313e626b998b146&width=1118&height=670&quality=75&smart=true' }],
    sources: [
      mantaFoodAid,
      { label: 'Ubicación del barrio respecto a Nuevo Tarqui · Revista de Manabí', url: 'https://revistademanabi.com/2019/11/23/construyen-obras-que-aliviaran-ciertas-penurias-de-un-barrio/' },
      { label: 'Referencia de Nuevo Tarqui · Waze', url: 'https://www.waze.com/es/live-map/directions/ec/manabi/manta/patio-de-comidas-del-nuevo-tarqui?to=place.ChIJteATcyzhK5ARJ5aQ7WXLHfI' },
    ],
  },
  {
    id: 'manta-llamado-donaciones-2026-12-18',
    title: 'Manta pidió agua, ropa y comida preparada',
    summary: 'El Municipio solicitó donaciones para familias afectadas por las inundaciones el 18 de diciembre, según Ecuavisa. El punto sitúa el sector Jocay como referencia urbana. Confirma las necesidades y el punto de recepción de cada insumo con el organizador.',
    category: 'aidGap',
    canton: 'Manta',
    aidCanton: 'manta',
    latitude: -0.95988,
    longitude: -80.71612,
    eventDate: '2026-12-18',
    publishedAt: '2026-12-18',
    relevanceThrough: '2026-12-22',
    needs: ['Agua', 'Ropa', 'Comida preparada'],
    requestedSupplies: ['water'],
    sources: [
      { label: 'Ecuavisa · solicitud del Municipio de Manta', url: 'https://www.ecuavisa.com/ecuador/lluvias-en-manta-desbordan-dos-rios-y-abren-un-socavon-en-barbasquillo-20261218-0020.html' },
      { label: 'Referencia del barrio Jocay · OpenStreetMap/Mapcarta', url: 'https://mapcarta.com/N13111139050' },
    ],
  },
  {
    id: 'manta-tarqui-rio-burro-2026-12-18',
    title: 'Nuevo desbordamiento del río Burro en Tarqui y Jocay',
    summary: 'Gestión de Riesgos documentó inundaciones el 18 de diciembre en Jocay, 4 de Noviembre, San Pedro, San Valentín, calle 114 de Tarqui, María Auxiliadora, Porvenir Alto y Miraflores. El marcador sitúa el barrio Jocay como referencia.',
    category: 'overflow',
    origin: 'official',
    canton: 'Manta',
    latitude: -0.95988,
    longitude: -80.71612,
    eventDate: '2026-12-18',
    publishedAt: '2026-12-18T16:00:00-05:00',
    relevanceThrough: '2026-12-25',
    media: [{ label: 'Imágenes y cobertura del 18 de diciembre · Primicias', url: 'https://www.primicias.ec/sociedad/lluvia-manta-desbordamiento-rio-burro-inundaciones-manabi-fenomeno-elnino-139773/' }],
    sources: [
      { label: 'SNGR · sectores de Tarqui afectados', url: `${december18Report}#page=14` },
      { label: 'Referencia del barrio Jocay · OpenStreetMap/Mapcarta', url: 'https://mapcarta.com/N13111139050' },
    ],
  },
  {
    id: 'manta-barbasquillo-socavon-2026-12-18',
    title: 'Socavón y cierre reportado en la vía a Barbasquillo',
    summary: 'El 18 de diciembre se reportó un socavón entre las vías Circunvalación y Barbasquillo, con afectación del paso. El marcador señala el barrio como referencia. Confirma el estado actual antes de circular.',
    category: 'road',
    canton: 'Manta',
    latitude: -0.95154,
    longitude: -80.75273,
    eventDate: '2026-12-18',
    publishedAt: '2026-12-18',
    relevanceThrough: '2026-12-20',
    media: [{ label: 'Imágenes del socavón y del desbordamiento · Ecuavisa', url: 'https://www.ecuavisa.com/ecuador/lluvias-en-manta-desbordan-dos-rios-y-abren-un-socavon-en-barbasquillo-20261218-0020.html' }],
    sources: [
      { label: 'El Diario · reporte del operativo en Barbasquillo', url: 'https://eldiario.ec/manta/lluvias-en-manta-provocan-socavon-en-barbasquillo-desbordamientos-y-evacuaciones-18122026/' },
      { label: 'Referencia del barrio · OpenStreetMap/Mapcarta', url: 'https://mapcarta.com/N12066773600' },
    ],
  },
  {
    id: 'san-vicente-aluvion-2026-12-18',
    title: 'Nuevo aluvión y evacuaciones en San Vicente',
    summary: 'La SNGR registró desbordamientos en El Tillal, Rancho Rojo, El Bálsamo, La Pega y la desembocadura del río Alcatraz el 18 de diciembre. El 19 continuaban las labores de búsqueda. El marcador sitúa la cabecera cantonal como referencia. Consulta en Ayuda el estado documentado de los albergues.',
    category: 'overflow',
    origin: 'official',
    canton: 'San Vicente',
    latitude: -0.58963,
    longitude: -80.40846,
    eventDate: '2026-12-18',
    publishedAt: '2026-12-19T12:00:00-05:00',
    relevanceThrough: '2026-12-25',
    media: [
      { label: 'Foto de San Vicente del 18 de diciembre · Primicias', url: 'https://www.primicias.ec/sociedad/sanvicente-manabi-desatre-coe-emergencia-lluvias-elnino-139848/',
        imageUrl: 'https://imagenes.primicias.ec/files/og_thumbnail/uploads/2026/12/18/6b25c80004d2b.jpeg' },
      { label: 'Foto y crónica de San Vicente del 19 de diciembre · Primicias', url: 'https://www.primicias.ec/sociedad/fenomeno-elnino-desastre-san-vicente-manabi-lluvias-inundaciones-evacuacion-139864/',
        imageUrl: 'https://imagenes.primicias.ec/files/og_thumbnail/uploads/2026/12/19/6b26a62d74541.jpeg' },
    ],
    sources: [
      { label: 'SNGR · informe del 18 de diciembre', url: `${december18Report}#page=5` },
      { label: 'Associated Press · búsqueda del 19 de diciembre', url: 'https://apnews.com/article/f1d18667e016db512d30bfd39027476e' },
    ],
  },
  {
    id: 'chone-desbordamientos-2026-12-18',
    title: 'Desbordamientos de los ríos Danda, Garrapata y Colorado',
    summary: 'El informe del 18 de diciembre identificó afectaciones en Boyacá por el Danda, en sectores del sur de Chone por el Garrapata y en Colorado, parroquia Ricaurte, por el río Colorado. El marcador sitúa la ciudad de Chone como referencia cantonal.',
    category: 'overflow',
    origin: 'official',
    canton: 'Chone',
    latitude: -0.69909,
    longitude: -80.09445,
    eventDate: '2026-12-18',
    publishedAt: '2026-12-18',
    relevanceThrough: '2026-12-25',
    sources: [
      { label: 'SNGR · registro de los tres desbordamientos', url: `${december18Report}#page=2` },
      { label: 'Ubicación de Chone · OpenStreetMap/Mapcarta', url: 'https://mapcarta.com/es/19663956' },
    ],
  },
  {
    id: 'montecristi-los-bajos-inundacion-2026-12-18',
    title: 'Inundaciones y afectación vial hacia Los Bajos',
    summary: 'La SNGR registró el desbordamiento de una quebrada en Los Bajos y la vía Montecristi–Jaramijó. ECU 911 reportó acumulación de agua en la avenida Metropolitana. El marcador sitúa Bajo de Pechiche como referencia del sector.',
    category: 'flood',
    origin: 'official',
    canton: 'Montecristi',
    latitude: -1.08225,
    longitude: -80.67926,
    eventDate: '2026-12-18',
    publishedAt: '2026-12-18',
    relevanceThrough: '2026-12-25',
    media: [{ label: 'Fotos y cobertura de sectores afectados · El Diario', url: 'https://eldiario.ec/manabi/lluvias-inundan-24-sectores-de-montecristi-y-provocan-desbordamientos-y-danos-viales-18122026/' }],
    sources: [
      { label: 'SNGR · desbordamientos en Montecristi', url: `${december18Report}#page=2` },
      { label: 'CORAPE · reporte de ECU 911', url: 'https://radio.corape.org.ec/noticia/item/manabi-fuertes-lluvias-provocan-inundaciones-y-deslizamientos-en-varios-cantones' },
      { label: 'Referencia de Los Bajos · OpenStreetMap/Mapcarta', url: 'https://mapcarta.com/es/N249420961' },
    ],
  },
  {
    id: 'tosagua-el-tambo-ayuda-2026-12-18',
    title: 'El Tambo recibió kits y atención médica',
    summary: 'El 18 de diciembre, la Prefectura y el Municipio de Tosagua documentaron la entrega de 260 kits y el despliegue de una brigada médica para las familias afectadas del sector El Tambo. El punto sitúa la comunidad.',
    category: 'other',
    origin: 'official',
    canton: 'Tosagua',
    latitude: -0.75929,
    longitude: -80.24386,
    eventDate: '2026-12-18',
    publishedAt: '2026-12-18',
    aidReceived: [{ date: '2026-12-18', detail: '260 kits de ayuda humanitaria y brigada médica.', source: tosaguaAid }],
    media: [{ label: 'Fotos y reporte de entrega · Prefectura de Manabí', url: tosaguaAid.url }],
    sources: [
      tosaguaAid,
      { label: 'Ubicación de El Tambo · OpenStreetMap/Mapcarta', url: 'https://mapcarta.com/es/N4141200944' },
    ],
  },
  {
    id: 'san-vicente-chone-barquero-2026-12-19',
    title: 'Cierre reportado en la vía San Vicente–Chone, sector Barquero',
    summary: 'El parte vial consultado el 19 de diciembre registró el cierre a la altura de Barquero, informado por la CTE. El punto sitúa la localidad como referencia. Consulta ECU 911 para conocer el paso vigente antes de circular.',
    category: 'road',
    canton: 'San Vicente–Chone',
    latitude: -0.65719,
    longitude: -80.26779,
    eventDate: '2026-12-18',
    publishedAt: '2026-12-19',
    relevanceThrough: '2026-12-19',
    sources: [
      { label: 'Historial del corredor · EstadoVías', url: 'https://estadovias.ec/vias/chone-bahia-de-caraquez' },
      { label: 'MIT · afectaciones de la red vial del 18 de diciembre', url: 'https://www.mit.gob.ec/wp-content/uploads/downloads/2026/12/RVE_VIE18DIC.pdf#page=4' },
      { label: 'Consulta oficial de vías · ECU 911', url: 'https://www.ecu911.gob.ec/consulta-de-vias/' },
      { label: 'Referencia de Barquero · OpenStreetMap/Mapcarta', url: 'https://mapcarta.com/es/N8334760252' },
    ],
  },
  {
    id: 'charapoto-san-clemente-canitas-2026-12-09',
    title: 'Paso parcial reportado en la E15, sector Cañitas',
    summary: 'El MIT registró el cierre por deslaves el 9 de diciembre. En una actualización del 10 a las 09:42 informó que el paso estaba parcialmente habilitado mientras retiraba lodo. El marcador sitúa la localidad de Cañitas como referencia. Consulta el último estado antes de circular.',
    category: 'road',
    canton: 'Sucre',
    latitude: -0.85412,
    longitude: -80.46919,
    eventDate: '2026-12-09',
    publishedAt: '2026-12-10T09:42:00-05:00',
    relevanceThrough: '2026-12-11',
    sources: [
      { label: 'MIT · estado vial del 9 de diciembre', url: 'https://www.mit.gob.ec/wp-content/uploads/downloads/2026/12/RVE_MIE09DIC.pdf#page=4' },
      { label: 'MIT en X · habilitación parcial del 10 de diciembre', url: 'https://x.com/MIT_Ecuador/status/2131036908855742728' },
      { label: 'Referencia de Cañitas · OpenStreetMap', url: 'https://www.openstreetmap.org/node/4147563514' },
    ],
  },
  {
    id: 'san-antonio-san-vicente-road-2026-12-09',
    title: 'Cierre reportado en la vía San Antonio–San Vicente',
    summary: 'El MIT reportó el 9 de diciembre el cierre del corredor por deslaves en Horconcito, Barquero 1 y Salinas. El punto corresponde a la localidad de San Antonio como referencia del corredor. La fuente no delimita la afectación sobre el mapa.',
    category: 'road',
    canton: 'Chone–San Vicente',
    latitude: -0.70494,
    longitude: -80.16586,
    eventDate: '2026-12-09',
    publishedAt: '2026-12-09',
    relevanceThrough: '2026-12-11',
    sources: [
      { label: 'MIT · estado vial del 9 de diciembre', url: 'https://www.mit.gob.ec/wp-content/uploads/downloads/2026/12/RVE_MIE09DIC.pdf#page=4' },
      { label: 'Referencia de San Antonio · OpenStreetMap', url: 'https://www.openstreetmap.org/node/249598907' },
    ],
  },
  {
    "id": "pedernales-coaque-flood-2026-12-05",
    "title": "Desbordamiento del río Coaque",
    "summary": "La SNGR registró inundaciones que afectaron 104 viviendas el 5 de diciembre. En el corte del 9 de diciembre el río ya no constaba como desbordado. Punto aproximado de la localidad de Coaque.",
    "canton": "Pedernales",
    "latitude": 0.0093,
    "longitude": -80.0836,
    "eventDate": "2026-12-05",
    "sources": [
      {
        "label": "SNGR · SitRep 35, página 7",
        "url": "https://www.gestionderiesgos.gob.ec/wp-content/uploads/2026/12/SitRep_No_35_Lluvias_Manabi_29082026_al_09122026_18h52.pdf#page=7"
      },
      {
        "label": "Referencia aproximada de Coaque",
        "url": "https://es-bo.topographic-map.com/map-1xmjrr/Coaque/"
      }
    ],
    "origin": "official",
    "category": "overflow",
    "publishedAt": "2026-12-09",
    "relevanceThrough": "2026-12-20"
  },
  {
    "id": "rocafuerte-sosote-guarango-2026-12-05",
    "title": "Inundación en Sosote por la quebrada Guarango",
    "summary": "El desbordamiento del 5 de diciembre afectó viviendas en Sosote. El informe del 9 de diciembre anotó 68 viviendas afectadas y que la quebrada había vuelto a su cauce normal al corte. Punto aproximado de Sosote.",
    "canton": "Rocafuerte",
    "latitude": -0.9592,
    "longitude": -80.4699,
    "eventDate": "2026-12-05",
    "sources": [
      {
        "label": "SNGR · SitRep 35, página 7",
        "url": "https://www.gestionderiesgos.gob.ec/wp-content/uploads/2026/12/SitRep_No_35_Lluvias_Manabi_29082026_al_09122026_18h52.pdf#page=7"
      },
      {
        "label": "Referencia aproximada de Sosote",
        "url": "https://es-pa.topographic-map.com/map-8kd2z4/Sosote/"
      }
    ],
    "origin": "official",
    "category": "overflow",
    "publishedAt": "2026-12-09",
    "relevanceThrough": "2026-12-20"
  },
  {
    "id": "tosagua-carrizal-flood-2026-12-05",
    "media": [
      { "label": "Foto aérea de las inundaciones de Tosagua · El Diario", "url": "https://eldiario.ec/lamarea/inundaciones-golpean-a-tosagua-familias-lo-pierden-todo-y-comerciantes-quedan-afectados-tras-desbordamiento-del-rio-carrizal-05122026/" },
      { "label": "Foto de la evaluación de daños en Tosagua · El Universo", "url": "https://www.eluniverso.com/comunidad/ecuador/inundaciones-en-tosagua-200-personas-fueron-evacuadas-en-botes-nota/" }
    ],
    "title": "Inundación por el río Carrizal en Tosagua",
    "summary": "El desbordamiento del 5 de diciembre afectó 150 viviendas según el informe provincial. Al corte del 9 de diciembre, la SNGR registró que el río había retornado a su cauce. Punto aproximado en la ciudad de Tosagua.",
    "canton": "Tosagua",
    "latitude": -0.78501,
    "longitude": -80.23382,
    "eventDate": "2026-12-05",
    "sources": [
      {
        "label": "SNGR · SitRep 35, página 7",
        "url": "https://www.gestionderiesgos.gob.ec/wp-content/uploads/2026/12/SitRep_No_35_Lluvias_Manabi_29082026_al_09122026_18h52.pdf#page=7"
      },
      {
        "label": "Referencia de Tosagua · OpenStreetMap/Mapcarta",
        "url": "https://mapcarta.com/es/19646786"
      }
    ],
    "origin": "official",
    "category": "overflow",
    "publishedAt": "2026-12-09",
    "relevanceThrough": "2026-12-20"
  },
  {
    "id": "chone-san-antonio-flood-2026-12-09",
    "title": "Nuevos desbordamientos en San Antonio de Chone",
    "summary": "El Diario reportó el 9 de diciembre un nuevo desbordamiento en La Greda. La Prefectura había documentado días antes que el agua de los ríos La Greda y La Raya llegó hasta La Segua. El humedal sirve de referencia en el mapa, sin delimitar el área inundada.",
    "canton": "Chone",
    "latitude": -0.705,
    "longitude": -80.20361,
    "eventDate": "2026-12-09",
    "sources": [
      {
        "label": "El Diario · emergencia por lluvias, 9 de diciembre",
        "url": "https://www.eldiario.ec/manabi/emergencia-en-manabi-chone-tosagua-y-rocafuerte-amanecen-con-varias-emergenca-tras-intensa-lluvia-09122026/"
      },
      {
        "label": "Prefectura de Manabí · La Greda, La Raya y La Segua",
        "url": "https://www.manabi.gob.ec/index.php/600-familias-afectadas-en-san-antonio-prefectura-limpia-rios-y-palizadas/"
      },
      {
        "label": "Referencia geográfica del humedal La Segua · FLACSO",
        "url": "https://biblio.flacsoandes.edu.ec/libros/digital/58660.pdf#page=82"
      }
    ],
    "category": "overflow",
    "publishedAt": "2026-12-09",
    "relevanceThrough": "2026-12-20"
  },
  {
    "id": "manta-jocay-rio-burro-2026-12-09",
    "media": [{ "label": "Reportaje de los ríos Manta y Burro · RTS", "url": "https://www.rts.com.ec/noticia/desbordamiento-de-los-rios-manta-y-burro-deja-mas-de-100-viviendas-afectadas-en-manabi/" }],
    "title": "Río Burro desbordado en el barrio Jocay",
    "summary": "RTS reportó el desbordamiento del río Burro y daños en viviendas durante la mañana del 9 de diciembre. El marcador sitúa aproximadamente el barrio Jocay y no representa los límites del agua.",
    "canton": "Manta",
    "latitude": -0.95988,
    "longitude": -80.71612,
    "eventDate": "2026-12-09",
    "sources": [
      {
        "label": "RTS · desbordamiento de los ríos Manta y Burro",
        "url": "https://www.rts.com.ec/noticia/desbordamiento-de-los-rios-manta-y-burro-deja-mas-de-100-viviendas-afectadas-en-manabi/"
      },
      {
        "label": "Referencia del barrio Jocay · OpenStreetMap/Mapcarta",
        "url": "https://mapcarta.com/N13111139050"
      }
    ],
    "category": "overflow",
    "publishedAt": "2026-12-09",
    "relevanceThrough": "2026-12-20"
  },
  {
    id: 'puerto-lopez-rain-flooding-2026-12-08',
    title: 'Lluvias e inundaciones reportadas en Puerto López',
    summary:
      'Ecuavisa informó que la lluvia comenzó cerca de las 18:00 del 8 de diciembre y causó inundaciones en calles y viviendas; algunas familias evacuaron y varios vehículos quedaron atrapados. El Municipio desplegó maquinaria para retirar sedimentos. Es un reporte del evento del 8 de diciembre, no una alerta vigente; verifica información oficial antes de viajar o tomar decisiones.',
    category: 'flood',
    canton: 'Puerto López',
    // Approximate cabecera locality from the Ministry of Telecommunications' public infocentro directory.
    latitude: -1.55163817,
    longitude: -80.810895,
    eventDate: '2026-12-08',
    publishedAt: '2026-12-09T06:16:00-05:00',
    relevanceThrough: '2026-12-23',
    media: [
      { label: 'Ver el video y las imágenes de Ecuavisa', url: 'https://www.ecuavisa.com/ecuador/aguacero-puerto-lopez-evacuacion-familias-20261209-0003.html' },
    ],
    sources: [
      {
        label: 'Ecuavisa · 9 dic 2026',
        url: 'https://www.ecuavisa.com/ecuador/aguacero-puerto-lopez-evacuacion-familias-20261209-0003.html',
      },
      {
        label: 'Teleamazonas · 8 dic 2026',
        url: 'https://www.teleamazonas.com/actualidad/noticias/ecuador/lluvias-tormentas-electricas-puerto-lopez-manabi-inamhi-135357/',
      },
      {
        label: 'ECU 911 Zona 4 · monitoreo en Puerto López, 9 dic 2026',
        url: 'https://x.com/ECU911PVO',
      },
      {
        label: 'El Diario · lluvias y calles anegadas, 8 dic 2026',
        url: 'https://www.eldiario.ec/manabi/intensa-lluvia-inunda-puerto-lopez-corrientes-de-agua-arrastran-vehiculos-e-ingresan-a-viviendas-08122026/',
      },
      {
        label: 'Coordenada aproximada · directorio público del MINTEL',
        url: 'https://www.telecomunicaciones.gob.ec/wp-content/uploads/2013/01/Direcciones-Infocentros-Implementados_Por-Implementar-1-did_infocentro.pdf#page=52',
      },
    ],
  },
  {
    id: 'e15-ayampe-la-rinconada-closure-2026-12-08',
    title: 'E15 en Ayampe–La Rinconada: novedades viales',
    summary:
      'ECU 911 reportó un cierre a las 06:38 del 10 de diciembre. A las 11:20, el MIT informó que retiró palizada en Ayampe para restablecer la conectividad. La actualización describe trabajos en el sector y no acredita el paso en todo el corredor. Punto aproximado en Ayampe; confirma el último estado vial antes de viajar.',
    category: 'road',
    canton: 'Puerto López',
    // The official directory locates the Ayampe community facility; it is a locality reference, not the collapse point.
    latitude: -1.6769328,
    longitude: -80.8120344,
    eventDate: '2026-12-08',
    publishedAt: '2026-12-10T11:20:00-05:00',
    relevanceThrough: '2026-12-13',
    sources: [
      {
        label: 'Teleamazonas · 10 dic 2026',
        url: 'https://www.teleamazonas.com/actualidad/noticias/ecuador/conexion-manabi-santa-elena-puente-bailey-135473/',
      },
      {
        label: 'ECU 911 Zona 4 · estado vial 10 dic 2026',
        url: 'https://x.com/ECU911PVO/status/2130990492191949039',
      },
      {
        label: 'MIT en X · trabajos en Ayampe, 10 de diciembre',
        url: 'https://x.com/MIT_Ecuador/status/2131061531718619552',
      },
      {
        label: 'ECU 911 · consulta oficial de estado vial',
        url: 'https://www.ecu911.gob.ec/consulta-de-vias/',
      },
      {
        label: 'Coordenada aproximada de Ayampe · directorio público del MINTEL',
        url: 'https://www.telecomunicaciones.gob.ec/wp-content/uploads/2013/01/Direcciones-Infocentros-Implementados_Por-Implementar-1-did_infocentro.pdf#page=52',
      },
    ],
  },
  {
    id: 'san-vicente-flood-2026-12-05',
    title: 'Inundación y aluvión en San Vicente',
    summary:
      'El SitRep 35 de la Secretaría Nacional de Gestión de Riesgos, publicado el 9 de diciembre y actualizado hasta las 18:52, documenta el evento del 5 de diciembre: desbordamientos de quebradas y del río Alcatraz afectaron varios sectores; registra 4 fallecidos, 48 heridos y 6.790 personas afectadas directamente. El informe también describe labores de respuesta el 9 de diciembre. Registro histórico con datos al corte indicado; no representa una alerta activa.',
    category: 'overflow',
    canton: 'San Vicente',
    // Approximate public locality point; impacts were reported across multiple sectors.
    latitude: -0.58963,
    longitude: -80.40846,
    eventDate: '2026-12-05',
    publishedAt: '2026-12-09T19:00:02-05:00',
    relevanceThrough: '2026-12-23',
    media: [
      { label: 'Ver la galería fotográfica de Primicias', url: 'https://www.primicias.ec/sociedad/fotos-sanvicente-manabi-danos-lluvias-inundaciones-elnino-138731/' },
      { label: 'Ver el video del sobrevuelo del 8 de diciembre', url: 'https://www.primicias.ec/sociedad/sanvicente-manabi-danos-inundaciones-video-sobrevuelo-fenomeno-elnino-138923/' },
      { label: 'Ver el anexo fotográfico de la SNGR', url: 'https://www.gestionderiesgos.gob.ec/wp-content/uploads/2026/12/Informe-de-Situacion-Lluvias-El-Nino-No-01-Canton-San-Vicente-05082026-al-06122026-01h00.pdf#page=4' },
    ],
    sources: [
      {
        label: 'SNGR · SitRep provincial 35, publicado 9 dic 2026',
        url: 'https://www.gestionderiesgos.gob.ec/wp-content/uploads/2026/12/SitRep_No_35_Lluvias_Manabi_29082026_al_09122026_18h52.pdf',
      },
      {
        label: 'Primicias · cobertura del evento, 5 dic 2026',
        url: 'https://www.primicias.ec/sociedad/lluvia-sanvicente-manabi-inundaciones-fenomeno-elnino-emergencias-138722/',
      },
      {
        label: 'Coordenada aproximada de la localidad · OpenStreetMap/Mapcarta',
        url: 'https://mapcarta.com/es/19648242',
      },
    ],
  },
  {
    id: 'san-vicente-alcatraz-bridge-damage-2026-12-05',
    media: [{ label: 'Video del socavón cerca del puente Alcatraz · Ecuavisa', url: 'https://rudo.video/vod/ioiwQC4fP', preview: 'video' }],
    title: 'Puente destruido en la vía San Vicente–Jama',
    summary:
      'El MIT informó el 8 de diciembre que un puente de la vía San Vicente–Jama fue destruido y que trabajaba en un badén y una variante en Alcatraz. La Prefectura había reportado el colapso de la carretera junto al puente sobre el río Alcatraz. El Mercurio reportó el 7 de diciembre que se recuperó el paso vehicular en la vía tras retirar material; esto no confirma reparación definitiva del puente. La línea muestra solo el trazado cartográfico del puente, no la extensión del daño ni un cierre.',
    category: 'bridge',
    canton: 'San Vicente',
    // Approximate midpoint of the publicly mapped E15 Alcatraz bridge; not damage geometry.
    latitude: -0.58485695,
    longitude: -80.4115159,
    eventDate: '2026-12-05',
    publishedAt: '2026-12-08',
    relevanceThrough: '2026-12-17',
    geometry: {
      type: 'LineString',
      coordinates: [
        [-80.4114092, -0.5849873],
        [-80.4116226, -0.5847267],
      ],
    },
    geometryNote: 'Trazado cartográfico del puente; no delimita el daño ni el cierre.',
    sources: [
      {
        label: 'MIT · boletín 896, 8 dic 2026',
        url: 'https://www.mit.gob.ec/el-presidente-daniel-noboa-visito-san-vicente-tras-fuertes-lluvias-en-manabi/',
      },
      {
        label: 'Prefectura de Manabí · respuesta en San Vicente, 7 dic 2026',
        url: 'https://www.manabi.gob.ec/index.php/coe-provincial-activa-respuesta-interinstitucional-ante-la-emergencia-en-san-vicente/',
      },
      {
        label: 'El Mercurio · tránsito recuperado tras retiro de material, 7 dic 2026',
        url: 'https://elmercuriomanta.ec/index.php/2026/12/07/manabi-recuperan-el-paso-entre-san-vicente-y-jama-mientras-otras-vias-mantienen-restricciones/',
      },
      {
        label: 'Geometría cartográfica del puente E15 Alcatraz · OpenStreetMap',
        url: 'https://www.openstreetmap.org/way/229661935',
      },
    ],
  },
  {
    id: 'junin-portoviejo-road-closure-2026-12-09',
    title: 'Cierre de la vía Junín–Portoviejo por deslizamiento',
    summary:
      'Lluvias del 9 de diciembre provocaron un deslizamiento en el cerro de Junín y cerraron la conexión vial entre Junín, Bolívar y Portoviejo. El reporte de El Comercio, que cita al MIT y a la Alcaldía de Junín, indica que maquinaria trabajaba en la limpieza y que la reapertura dependía de revisar la seguridad del tramo. El ECU 911 seguía reportando el cierre el 10 de diciembre. Punto aproximado en la cabecera de Junín; no se publica geometría verificable del tramo afectado. Revisa el estado oficial antes de viajar.',
    category: 'road',
    canton: 'Junín',
    // Approximate cantonal-seat point from the public MINTEL locality directory, not the landslide site.
    latitude: -0.9308056,
    longitude: -80.20475,
    eventDate: '2026-12-09',
    publishedAt: '2026-12-10',
    relevanceThrough: '2026-12-13',
    sources: [
      {
        label: 'El Comercio · cierre en Cerro de Junín, 9 dic 2026',
        url: 'https://www.elcomercio.com/actualidad/ecuador/deslizamiento-cerro-junin-deja-vehiculos-atrapados-y-bloquea-carretera-manabi/',
      },
      {
        label: 'ECU 911 Zona 4 · estado vial 10 dic 2026',
        url: 'https://x.com/ECU911PVO/status/2130990492191949039',
      },
      {
        label: 'Coordenada aproximada de Junín · directorio público del MINTEL',
        url: 'https://www.telecomunicaciones.gob.ec/wp-content/uploads/2013/01/Direcciones-Infocentros-Implementados_Por-Implementar-1-did_infocentro.pdf#page=52',
      },
    ],
  },
  {
    id: 'canoa-san-vicente-road-works-2026-12-10',
    title: 'Paso parcial reportado entre Canoa y San Vicente',
    summary:
      'El ECU 911 reportó paso parcialmente habilitado en la vía Canoa–San Vicente el 10 de diciembre; la Prefectura había informado el 7 de diciembre que la vía permanecía cerrada durante trabajos de recuperación. Es una referencia histórica del estado comunicado en esas fechas, no confirma la condición actual. Punto aproximado en Canoa, no en el sitio exacto de la afectación.',
    category: 'road',
    canton: 'Sucre',
    latitude: -0.4625498,
    longitude: -80.4558384,
    eventDate: '2026-12-10',
    publishedAt: '2026-12-10',
    relevanceThrough: '2026-12-13',
    sources: [
      {
        label: 'ECU 911 Zona 4 · estado vial 10 dic 2026',
        url: 'https://x.com/ECU911PVO/status/2130990492191949039',
      },
      {
        label: 'Prefectura de Manabí · trabajos en la vía San Vicente–Canoa, 7 dic 2026',
        url: 'https://www.manabi.gob.ec/index.php/coe-provincial-activa-respuesta-interinstitucional-ante-la-emergencia-en-san-vicente/',
      },
      {
        label: 'Referencia aproximada de Canoa · OpenStreetMap',
        url: 'https://www.openstreetmap.org/relation/285927',
      },
    ],
  },
  {
    id: 'chamanga-pedernales-road-subsidence-2026-12-10',
    title: 'Socavón reportado en la vía Chamanga–Pedernales',
    summary:
      'El ECU 911 reportó paso parcial por socavón en la conexión San José de Chamanga–Pedernales el 10 de diciembre; Primicias informó socavones señalizados en el tramo el día anterior. Las fuentes no ubican el punto exacto del daño. Marcador aproximado en Pedernales, sin representar el recorrido ni la extensión del socavón; el reporte no acredita el estado de hoy.',
    category: 'road',
    canton: 'Pedernales',
    latitude: 0.0693259,
    longitude: -79.8451737,
    eventDate: '2026-12-10',
    publishedAt: '2026-12-10',
    relevanceThrough: '2026-12-13',
    sources: [
      {
        label: 'ECU 911 Zona 4 · estado vial 10 dic 2026',
        url: 'https://x.com/ECU911PVO/status/2130990492191949039',
      },
      {
        label: 'Primicias · novedades viales por lluvias, 9 dic 2026',
        url: 'https://www.primicias.ec/sociedad/cierres-vias-ecuador-lluvias-manabi-guayas-rios-eloro-9diciembre-139012/',
      },
      {
        label: 'Referencia aproximada de Pedernales · OpenStreetMap',
        url: 'https://www.openstreetmap.org/relation/112908',
      },
    ],
  },
  {
    id: 'tosagua-bahia-road-subsidence-2026-12-10',
    title: 'Socavón y paso parcial reportados en la vía Tosagua–Bahía',
    summary:
      'El ECU 911 reportó circulación parcialmente habilitada por socavón en la vía Tosagua–Bahía el 10 de diciembre. El Universo describió la misma restricción el 9 de diciembre y el MIT registró asentamientos y socavación en el acceso vial de Tosagua en su parte del 8 de diciembre. La ubicación es una referencia aproximada en Tosagua; no señala el punto exacto ni la extensión del daño y no confirma transitabilidad actual.',
    category: 'road',
    canton: 'Tosagua',
    latitude: -0.7755207,
    longitude: -80.2577186,
    eventDate: '2026-12-10',
    publishedAt: '2026-12-10',
    relevanceThrough: '2026-12-13',
    sources: [
      {
        label: 'ECU 911 Zona 4 · estado vial 10 dic 2026',
        url: 'https://x.com/ECU911PVO/status/2130990492191949039',
      },
      {
        label: 'El Universo · estado de las vías en Manabí, 9 dic 2026',
        url: 'https://www.eluniverso.com/comunidad/ecuador/este-es-el-estado-de-las-vias-en-manabi-y-santo-domingo-este-miercoles-9-nota/',
      },
      {
        label: 'MIT · reporte vial de Manabí, 8 dic 2026',
        url: 'https://www.mit.gob.ec/wp-content/uploads/downloads/2026/12/RVE_MAR08DIC.pdf#page=4',
      },
      {
        label: 'Referencia aproximada de Tosagua · OpenStreetMap',
        url: 'https://www.openstreetmap.org/relation/112903',
      },
    ],
  },
  {
    id: 'canuto-calceta-road-subsidence-2026-12-10',
    title: 'Socavones y paso parcial reportados en la vía Canuto–Calceta',
    summary:
      'El ECU 911 reportó paso parcial por socavón en la vía Canuto–Calceta el 10 de diciembre. Primicias indicó el 9 de diciembre que la vía alterna Canuto–Calceta presentaba socavones y reducción de carriles. El sitio puntual no está georreferenciado en esas fuentes; el marcador aproxima la localidad de Canuto y no delimita el tramo afectado ni indica el estado actual.',
    category: 'road',
    canton: 'Chone',
    latitude: -0.7991861,
    longitude: -80.12913,
    eventDate: '2026-12-10',
    publishedAt: '2026-12-10',
    relevanceThrough: '2026-12-13',
    sources: [
      {
        label: 'ECU 911 Zona 4 · estado vial 10 dic 2026',
        url: 'https://x.com/ECU911PVO/status/2130990492191949039',
      },
      {
        label: 'Primicias · novedades viales por lluvias, 9 dic 2026',
        url: 'https://www.primicias.ec/sociedad/cierres-vias-ecuador-lluvias-manabi-guayas-rios-eloro-9diciembre-139012/',
      },
      {
        label: 'Referencia aproximada de Canuto · OpenStreetMap',
        url: 'https://www.openstreetmap.org/node/249422151',
      },
    ],
  },
]
