import { censusViewer } from './population'

export const scannedOfficialSources = {
  sngr: ['Secretaría Nacional de Gestión de Riesgos', 'Emergencias y asistencia humanitaria', 'https://www.gestionderiesgos.gob.ec/'],
  ecu911: ['ECU 911', 'Emergencias y estado de vías', 'https://www.ecu911.gob.ec/consulta-de-vias/'],
  mit: ['Ministerio de Infraestructura y Tecnología', 'Red vial estatal y cierres', 'https://www.mit.gob.ec/'],
  inamhi: ['INAMHI', 'Lluvias, crecidas y advertencias meteorológicas', 'https://servicios.inamhi.gob.ec/alertas/'],
  msp: ['Ministerio de Salud Pública', 'Salud pública y respuesta a emergencias', 'https://www.salud.gob.ec/'],
  mdh: ['Ministerio de Desarrollo Humano', 'Ayuda y atención a familias', 'https://www.desarrollohumano.gob.ec/'],
  cnel: ['CNEL EP', 'Afectaciones y recuperación del servicio eléctrico', 'https://www.cnelep.gob.ec/'],
  'prefectura-manabi': ['Prefectura de Manabí', 'Vías provinciales y asistencia', 'https://www.manabi.gob.ec/'],
  'gad-manta': ['Municipio de Manta', 'Afectaciones y respuesta municipal en Manta', 'https://manta.gob.ec/'],
  'gad-guayaquil': ['Municipio de Guayaquil', 'Afectaciones y respuesta municipal en Guayaquil', 'https://guayaquil.gob.ec/'],
  'quito-informa': ['Quito Informa', 'Afectaciones y respuesta municipal en Quito', 'https://www.quitoinforma.gob.ec/'],
} as const

export const directOfficialSources = [
  ['Alertas Ecuador', 'Alertas y preparación ante amenazas', 'https://alertasecuador.gob.ec/'],
  ['Instituto Geofísico de la EPN', 'Sismos y actividad volcánica', 'https://apps2.igepn.edu.ec/'],
  ['INOCAR', 'Oleaje, aguajes y tsunamis', 'https://www.inocar.mil.ec/web/'],
] as const
export const officialGeoViewers = [
  ['Registro Social', 'Registro administrativo de hogares y personas para focalización de programas sociales. Revisa la cobertura y el corte indicados en el visor.', 'https://geovisor.registrosocial.gob.ec/'],
  ['INEC · Censo Ecuador 2022', 'Población residente, hogares y viviendas por provincia, cantón y parroquia.', censusViewer],
  ['Prefectura de Manabí · Geovisor', 'Mapas temáticos de población, salud, transporte y planificación territorial en Manabí.', 'https://geovisor.manabi.gob.ec/'],
  ['Prefectura de Manabí · Red vial provincial', 'Cartografía de referencia para ubicar caminos y tramos. Para cierres vigentes, consulta los partes de tránsito.', 'https://geovisor.manabi.gob.ec/layers/geonode%3AL_SISTEMA_VIAL_PROVINCIAL'],
  ['Instituto Geográfico Militar', 'Cartografía oficial, ortofotos y modelos de elevación de Ecuador.', 'https://www.geoportaligm.gob.ec/visores_geograficos/index.html'],
  ['Alertas Ecuador · Zonas expuestas', 'Mapas de amenaza de inundaciones y movimientos en masa asociados a El Niño.', 'https://alertasecuador.gob.ec/el_nino/zonas-expuestas/'],
  ['Ministerio del Ambiente · S-PRACC', 'Consulta amenazas y proyecciones climáticas, incluidas inundaciones y sequías.', 'https://spracc.ambiente.gob.ec/geovisor-web-s-pracc/frontend/'],
] as const
