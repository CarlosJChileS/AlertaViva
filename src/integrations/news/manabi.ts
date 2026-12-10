export type ManabiNewsCategory = 'rain' | 'bridge' | 'road' | 'flood' | 'landslide' | 'other'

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
    title: 'E15 cerrada en el tramo Ayampe–La Rinconada',
    summary:
      'ECU 911 informó el 10 de diciembre que la vía Ayampe–La Rinconada seguía cerrada por hundimiento de calzada. Teleamazonas informó ese día que las lluvias ocasionaron pérdida de calzada en el tramo La Entrada–Ayampe y que el MIT trasladaba un puente Bailey para una solución provisional; no indicó fecha de reapertura. Son tramos descritos por nombre, sin límites geográficos suficientes para dibujar su recorrido. El marcador es una referencia aproximada en Ayampe; confirma el estado vial antes de viajar.',
    category: 'road',
    canton: 'Puerto López',
    // The official directory locates the Ayampe community facility; it is a locality reference, not the collapse point.
    latitude: -1.6769328,
    longitude: -80.8120344,
    eventDate: '2026-12-08',
    publishedAt: '2026-12-10T08:45:00-05:00',
    relevanceThrough: '2026-12-13',
    sources: [
      {
        label: 'Teleamazonas · 10 dic 2026',
        url: 'https://www.teleamazonas.com/actualidad/noticias/ecuador/conexion-manabi-santa-elena-puente-bailey-135473/',
      },
      {
        label: 'ECU 911 Zona 4 · estado vial 10 dic 2026',
        url: 'https://x.com/ECU911PVO',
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
    category: 'flood',
    canton: 'San Vicente',
    // Approximate public locality point; impacts were reported across multiple sectors.
    latitude: -0.58963,
    longitude: -80.40846,
    eventDate: '2026-12-05',
    publishedAt: '2026-12-09T19:00:02-05:00',
    relevanceThrough: '2026-12-23',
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
        url: 'https://x.com/ECU911PVO',
      },
      {
        label: 'Coordenada aproximada de Junín · directorio público del MINTEL',
        url: 'https://www.telecomunicaciones.gob.ec/wp-content/uploads/2013/01/Direcciones-Infocentros-Implementados_Por-Implementar-1-did_infocentro.pdf#page=52',
      },
    ],
  },
]
