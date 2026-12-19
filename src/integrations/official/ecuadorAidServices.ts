import type { Campaign } from './manabiCampaigns'

export const ecuadorAidServices: Campaign[] = [
  {
    category: 'coordination', province: 'Guayas', name: 'Manta nos necesita',
    location: 'Guayaquil · punto de entrega por confirmar',
    details: 'La portada del afiche anuncia una colecta solidaria desde Guayaquil para las familias de Manta. Queda por confirmar la dirección de entrega, el horario y qué insumos reciben.',
    schedule: 'La portada indica que la colecta termina el 23 de diciembre.',
    endsAt: '2026-12-24T00:00:00-05:00',
  },
  {
    category: 'donations', province: 'Guayas', name: 'Bodegas de donaciones de la Junta de Beneficencia',
    location: 'Guayaquil · José Mascote, entre Julián Coronel y Piedrahita',
    directionsAddress: 'José Mascote entre Julián Coronel y Piedrahita, Guayaquil, Ecuador',
    details: 'La campaña La Junta nos Junta recibe alimentos no perecibles, agua embotellada y artículos de higiene y limpieza. La asistencia de la campaña incluye Manabí. Confirma el horario antes de llevar tus aportes.',
    reportedOn: '2026-12-19',
    source: { label: 'Teleamazonas · Acopios reportados el 19 de diciembre', url: 'https://www.teleamazonas.com/actualidad/noticias/ecuador/centros-acopio-donaciones-afectados-inundaciones-manabi-136402/' },
    contact: { label: 'Junta de Beneficencia · Campaña y dirección de entrega', url: 'https://www.juntadebeneficencia.org.ec/2026/11/24/atencion-medica-y-entrega-de-alimentos-la-ayuda-humanitaria-se-extiende-a-seis-provincias-mediante-la-la-junta-nos-junta/' },
  },
  {
    category: 'services', province: 'Guayas', name: 'Atención municipal 181 Responde', location: 'Guayaquil',
    details: 'Solicita atención municipal por acumulación de agua, limpieza y otros servicios del barrio. Pide el número de caso para dar seguimiento.',
    publicPhone: '181',
    source: { label: 'Alcaldía de Guayaquil · Línea 181', url: 'https://guayaquil.gob.ec/linea-articula-atencion-municipal-respuesta-integral-ciudad/' },
  },
  {
    category: 'services', province: 'Guayas', name: 'Veterinaria municipal gratuita de ProAnimal',
    location: 'Guayaquil · Centro Veterinario Municipal y sedes barriales',
    details: 'La Alcaldía informa que cuenta con atención veterinaria gratuita en sedes y brigadas. Consulta al 181 por el punto más cercano, horarios y servicios disponibles para tu mascota.',
    publicPhone: '181',
    source: { label: 'Alcaldía de Guayaquil · Atención gratuita para mascotas', url: 'https://guayaquil.gob.ec/millon-servicios-veterinarios-fortalecen-bienestar-animal-guayaquil/' },
  },
  {
    category: 'services', province: 'Los Ríos', name: 'Apoyo para niñas y niños afectados por lluvias',
    location: 'Babahoyo · Pimocha y La Carolina 1',
    details: 'El Ministerio de Desarrollo Humano y World Vision documentaron espacios de apoyo para la niñez y entregas a familias de centros infantiles. Consulta qué espacios están funcionando y cómo acceder.',
    reportedOn: '2026-12-11',
    source: { label: 'Ministerio de Desarrollo Humano · Respuesta en Los Ríos', url: 'https://www.desarrollohumano.gob.ec/el-gobierno-nacional-y-world-vision-ecuador-garantizan-acceso-a-agua-segura-y-proteccion-de-la-ninez-afectada-por-las-lluvias-en-los-rios/' },
  },
  {
    category: 'services', province: 'Los Ríos', name: 'Filtros de agua para comunidades de Pimocha',
    location: 'Babahoyo · Flor de Los Ríos, San Fernando y La Marujita',
    details: 'El Ministerio de Desarrollo Humano y World Vision informaron que instalaron filtros para hogares afectados. Consulta en tu comunidad qué puntos están funcionando y cómo acceder al agua.',
    reportedOn: '2026-12-11',
    source: { label: 'Ministerio de Desarrollo Humano · Agua segura en Pimocha', url: 'https://www.desarrollohumano.gob.ec/el-gobierno-nacional-y-world-vision-ecuador-garantizan-acceso-a-agua-segura-y-proteccion-de-la-ninez-afectada-por-las-lluvias-en-los-rios/' },
  },
  {
    category: 'services', province: 'Esmeraldas', name: 'Abastecimiento de agua por la emergencia',
    location: 'Provincia de Esmeraldas · puntos de entrega por confirmar',
    details: 'El COE Nacional informó que se gestionó el traslado de una planta potabilizadora móvil. Consulta a tu municipio por los puntos de abastecimiento y horarios del día.',
    reportedOn: '2026-12-09',
    source: { label: 'MIT · Abastecimiento de agua en Esmeraldas', url: 'https://www.mit.gob.ec/coe-nacional-prioriza-el-abastecimiento-de-agua-y-la-atencion-vial-ante-el-nino-en-la-provincia-de-esmeraldas/' },
  },
  {
    category: 'services', province: 'Galápagos', name: 'Atención de salud para familias afectadas de Santa Cruz',
    location: 'Santa Cruz · Hospital Básico República del Ecuador',
    details: 'El MSP documentó atención en territorio y alojamientos temporales por las inundaciones. Llama al 171 para consultar la atención programada en centros de salud.',
    reportedOn: '2026-11-21', publicPhone: '171',
    source: { label: 'MSP · Respuesta sanitaria en Santa Cruz', url: 'https://www.salud.gob.ec/comunicado-msp-mantiene-la-atencion-medica-para-las-familias-de-santa-cruz-ante-nuevas-inundaciones/' },
  },
  {
    category: 'utilities', province: 'Santa Elena', name: 'Reportes de fugas y reboses · Aguapen EP', location: 'Santa Elena · central de Aguapen EP',
    details: 'Contacta a Aguapen por fugas en la calle, reboses de aguas servidas o consultas de alcantarillado. La central publica la extensión 142 para alcantarillado.',
    publicPhone: '+59343716200',
    source: { label: 'Aguapen EP · Central y extensiones', url: 'https://www.aguapen.gob.ec/contacto/' },
  },
  {
    category: 'utilities', province: 'El Oro', name: 'Atención de agua potable y alcantarillado · Aguas Machala EP', location: 'Machala · atención telefónica',
    details: 'Consulta con la empresa pública por novedades del suministro o del alcantarillado en tu sector.',
    publicPhone: '+59373702010',
    source: { label: 'Aguas Machala EP · Contacto institucional', url: 'https://aguasmachala.gob.ec/contacto/' },
  },
]
