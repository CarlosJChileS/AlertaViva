import type { SourceMediaLink } from '@/components/media/SourceMedia'
import type { AidSupply } from '../official/aidConnections'

export type ManabiNewsCategory = 'rain' | 'bridge' | 'road' | 'flood' | 'overflow' | 'landslide' | 'river' | 'watch' | 'aidGap' | 'service' | 'coast' | 'earthquake' | 'other'

export type ManabiNewsItem = {
  id: string
  title: string
  summary: string
  category: ManabiNewsCategory
  canton: string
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

/**
 * Verified news reports and situation updates for Manabí.
 * Coordinates are approximate locality markers, not incident boundaries or safe routes.
 * No source supplies a trusted road-segment line. The Alcatraz bridge item alone includes its
 * independently mapped bridge-asset outline, which does not represent damage extent or closure.
 */
export const manabiNews: readonly ManabiNewsItem[] = [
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
