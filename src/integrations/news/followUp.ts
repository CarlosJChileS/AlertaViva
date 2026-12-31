import { roadSources } from '../nationalRoads'

export const followUpLabels = {
  unknown: 'Sin seguimiento confirmado',
  responding: 'Atención reportada',
  partial: 'Solución parcial reportada',
  resolved: 'Resolución confirmada',
} as const

export type FollowUp = {
  status: Exclude<keyof typeof followUpLabels, 'unknown'>
  date: string
  action: string
  pending?: string
  source: { label: string; url: string }
}

const sitRep155 = 'https://www.gestionderiesgos.gob.ec/wp-content/uploads/2026/12/SitRep_No_155_Lluvias_29082026_al_19-12-2026_21-h51.pdf'
const burroFollowUp: FollowUp = {
  status: 'partial',
  date: '2026-12-19',
  action: 'Gestión de Riesgos confirmó que el río Burro dejó de desbordarse. Los equipos evacuaron y rescataron a personas y entregaron asistencia en los alojamientos temporales.',
  pending: 'El informe mantiene el registro de familias albergadas. Sigue por confirmar la recuperación de viviendas, calles y servicios en cada sector.',
  source: { label: 'Gestión de Riesgos · SitRep 155, página 15', url: `${sitRep155}#page=15` },
}

const followUps: Readonly<Partial<Record<string, FollowUp>>> = {
  'manta-tarqui-rio-burro-2026-12-18': burroFollowUp,
  'manta-miraflores-inundacion-2026-12-18': burroFollowUp,
  'san-vicente-aluvion-2026-12-18': {
    status: 'responding',
    date: '2026-12-19',
    action: 'Defensa y Bomberos realizaron evacuaciones y búsqueda. Gestión de Riesgos coordinó refugios y limpieza de viviendas afectadas por el lodo.',
    pending: 'El corte todavía documentaba operaciones de búsqueda. La recuperación de accesos y viviendas sigue por confirmar por sector.',
    source: { label: 'Gestión de Riesgos · SitRep 155, páginas 14–15', url: `${sitRep155}#page=14` },
  },
  'tosagua-carrizal-flood-2026-12-05': {
    status: 'partial',
    date: '2026-12-19',
    action: 'El informe registró el retorno del río Carrizal a su cauce normal y entregas de asistencia humanitaria los días 14 y 16 de diciembre.',
    pending: 'El informe aún contemplaba alojamiento con familias de acogida. No confirma que las viviendas afectadas estén reparadas.',
    source: { label: 'Gestión de Riesgos · SitRep 155, página 15', url: `${sitRep155}#page=15` },
  },
  'tosagua-el-tambo-ayuda-2026-12-18': {
    status: 'responding',
    date: '2026-12-18',
    action: 'La Prefectura y el Municipio documentaron una brigada médica y la entrega de 260 kits.',
    pending: 'Confirmar qué familias siguen necesitando insumos y atención.',
    source: { label: 'Prefectura de Manabí · atención en El Tambo', url: 'https://www.manabi.gob.ec/index.php/tosagua-recibe-kits-de-ayuda-humanitaria-y-atencion-medica-ante-la-emergencia-por-las-lluvias/' },
  },
  'san-vicente-alcatraz-bridge-damage-2026-12-05': {
    status: 'partial',
    date: '2026-12-18',
    action: 'El MIT confirmó que se restableció la circulación a la altura de Alcatraz. Continuaban los trabajos de recuperación y protección.',
    pending: 'Confirmar el fin de las obras y el estado vigente de la E15. El cierre reportado el 19 de diciembre en Briceño corresponde a otro punto del corredor.',
    source: { label: roadSources.mitAlcatraz.name, url: roadSources.mitAlcatraz.url },
  },
  'azuay-e59-giron-km41-2026-12-17': {
    status: 'partial', date: '2026-12-17',
    action: 'Se recuperó la plataforma vial y se restableció la circulación con paso controlado en el km 41.',
    pending: 'Confirmar cuándo se eliminan las restricciones y comprobar el estado de los demás tramos.',
    source: { label: roadSources.mitRecovery.name, url: roadSources.mitRecovery.url },
  },
  'manta-piedra-larga-deslizamiento-2026-12-18': {
    status: 'responding', date: '2026-12-29',
    action: 'El parte del ECU 911 del 29 de diciembre mantuvo el cierre de Manta–San Mateo en Piedra Larga.',
    pending: 'Confirmar la reapertura del tramo y las alternativas disponibles.',
    source: { label: 'La Hora · reporte del ECU 911', url: 'https://www.lahora.com.ec/sociedad/quito-hacia-la-costa-estas-son-las-vias-cerradas-y-parcialmente-habilitadas-en-ecuador-este-29-de-diciembre-20261229-0022.html' },
  },
  'san-vicente-chone-barquero-2026-12-19': {
    status: 'partial', date: '2026-12-20',
    action: 'El monitor vial de EcuadorAPI registró paso parcial para la vía San Vicente–Chone a las 00:21.',
    pending: 'El registro corresponde al corredor. Falta confirmar si reabrió el punto de Barquero y qué trabajos se ejecutaron allí.',
    source: { label: roadSources.roadMonitor.name, url: roadSources.roadMonitor.url },
  },
  'puyango-proteccion-puente-2026-12-19': {
    status: 'responding',
    date: '2026-12-19',
    action: 'Se reportaron trabajos de protección de los estribos del puente La Delicia y encauzamiento del río Puyango.',
    pending: 'Confirmar que terminaron los trabajos y consultar el estado actual de la vía.',
    source: { label: 'Primicias · reporte de trabajos del MIT', url: 'https://www.primicias.ec/sociedad/fenomeno-elnino-lluvias-inundaciones-manabi-santa-elena-guayas-139860/' },
  },
  'e30-banos-puyo-paso-parcial-2026-12-19': {
    status: 'partial',
    date: '2026-12-19',
    action: 'El corte vial registró paso parcial en el corredor Baños–Puyo.',
    pending: 'Confirmar la reparación de los daños reportados en Agoyán, San Jorge y Río Negro y la reapertura completa.',
    source: { label: 'Metro Ecuador · corte vial del 19 de diciembre', url: 'https://www.metroecuador.com.ec/noticias/2026/12/19/estado-de-las-vias-en-ecuador-este-19-de-diciembre-cierres-y-restricciones-por-las-lluvias-asociadas-a-el-nino/' },
  },
  'e15-ayampe-la-rinconada-closure-2026-12-08': {
    status: 'resolved',
    date: '2026-12-10',
    action: 'El MIT informó que retiró la palizada y restableció la circulación en el sector Ayampe.',
    pending: 'Confirmar el estado actual del resto del corredor antes de viajar.',
    source: {
      label: 'Comunicado del MIT sobre los trabajos en Ayampe',
      url: 'https://www.mit.gob.ec/gobierno-nacional-activa-acciones-de-respuesta-y-prevencion-ante-las-afectaciones-por-lluvias/',
    },
  },
  'tosagua-bahia-road-subsidence-2026-12-10': {
    status: 'partial',
    date: '2026-12-10',
    action: 'ECU 911 registró paso parcial por el socavón.',
    pending: 'Confirmar la reparación y la circulación actual.',
    source: {
      label: 'Estado vial de ECU 911 Zona 4',
      url: 'https://x.com/ECU911PVO/status/2130990492191949039',
    },
  },
  'junin-portoviejo-road-closure-2026-12-09': {
    status: 'responding',
    date: '2026-12-10',
    action: 'El parte del MIT registró trabajos de estabilización en el cerro de Junín.',
    pending: 'Confirmar la reapertura completa.',
    source: {
      label: 'Parte vial del MIT del 10 de diciembre',
      url: 'https://www.mit.gob.ec/wp-content/uploads/downloads/2026/12/RVE_JUE10DIC.pdf#page=4',
    },
  },
}

export function getNewsFollowUp(id: string) {
  return followUps[id]
}
