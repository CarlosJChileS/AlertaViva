export const roadSources = {
  metro: {
    name: 'Metro Ecuador · 19 dic., 09:39',
    url: 'https://metroworldnews-mwnecuador-prod.cdn.arcpublishing.com/noticias/2026/12/19/estado-de-las-vias-en-ecuador-este-19-de-diciembre-cierres-y-restricciones-por-las-lluvias-asociadas-a-el-nino/',
  },
  mit: {
    name: 'Ministerio de Infraestructura · 18 dic.',
    url: 'https://www.mit.gob.ec/mit-coordina-la-atencion-de-la-emergencia-vial-en-montanita-y-gestiona-soluciones-habitacionales-frente-a-el-nino/',
  },
  hora: {
    name: 'La Hora · 17 dic.',
    url: 'https://www.lahora.com.ec/sociedad/que-ruta-alterna-puedo-tomar-para-ir-de-quito-a-la-costa-20261217-0034.html',
  },
  vistazo: {
    name: 'Vistazo · 18 dic.',
    url: 'https://www.vistazo.com/amp/actualidad/2026-12-18-estado-de-vias-ecuador-carreteras-cerradas-restricciones-socavones-HE11374704',
  },
  mitRecovery: {
    name: 'MIT · Boletín 914, 17 dic.',
    url: 'https://www.mit.gob.ec/mit-recupera-la-circulacion-en-corredores-estrategicos-y-registra-un-95-de-avance-en-la-via-aloag-santo-domingo/',
  },
  mitAlcatraz: {
    name: 'MIT · Boletín 918, 18 dic.',
    url: 'https://www.mit.gob.ec/gobierno-nacional-despliega-acciones-en-territorio-ante-las-emergencias-por-las-lluvias/',
  },
  ecu911Dec30: {
    name: 'ECU 911 Zonal 4 · 30 dic.',
    url: 'https://x.com/ECU911PVO/status/2138245231585759365',
  },
  ecu911Dec29Coast: {
    name: 'ECU 911 Zonal 5 y 8 · 29 dic., 06:00',
    url: 'https://x.com/ecu911sambo/status/2137867986853605863',
  },
  roadMonitor: {
    name: 'EcuadorAPI · reporte del 20 dic., 00:21',
    url: 'https://www.ecuadorapi.com/estado-vias',
  },
} as const

export const roadStatuses = { closed: 'Cierre reportado', partial: 'Paso parcial reportado', reopened: 'Circulación restablecida al corte' } as const

type RoadNotice = readonly [
  province: string, road: string, status: keyof typeof roadStatuses, detail: string,
  source: keyof typeof roadSources, alternate?: string, incident?: string,
]

// Dated snapshots. Each status applies to the location and cut shown by its source.
export const nationalRoads: readonly RoadNotice[] = [
  ['Azuay', 'Cuenca – Girón – Pasaje – Machala', 'partial', 'Mantenimiento vial en varios tramos.', 'metro'],
  ['Azuay', 'E59 · Girón, sector El Pongo, km 41', 'partial', 'El MIT recuperó la mesa vial y habilitó paso controlado el 17 de diciembre. Falta confirmar circulación sin restricciones.', 'mitRecovery', undefined, 'azuay-e59-giron-km41-2026-12-17'],
  ['Azuay', 'Cuenca – Molleturo – Naranjal', 'partial', 'Deslizamiento en el km 95.', 'metro', 'El Triunfo – La Troncal – Cochancay'],
  ['Azuay', 'Paute – Guarumales – Méndez', 'partial', 'Restricciones en Sacre y el km 61.', 'metro'],
  ['Bolívar', 'Balsapamba – Chimbo por El Torneado', 'closed', 'Daño en un carril en Santa Lucía.', 'metro', 'E491 Chimbo – Guaranda por El Tejar'],
  ['Bolívar', 'Balsapamba – San Miguel', 'closed', 'Derrumbe en Huilluloma.', 'metro'],
  ['Bolívar', 'Balsapamba – Montalvo', 'closed', 'Deslizamiento en Las Peñas.', 'metro'],
  ['Bolívar', 'Guaranda – Guanujo – Echeandía (E494)', 'partial', 'Socavón en La Dolorosa.', 'metro'],
  ['Chimborazo', 'Tixán – Alausí', 'closed', 'Pérdida de calzada en el sector Casual.', 'hora'],
  ['Chimborazo', 'Riobamba – Pallatanga – Guayaquil', 'partial', 'Paso controlado en varios tramos.', 'hora'],
  ['Cotopaxi', 'Pilaló – Zumbahua', 'partial', 'Deslizamiento en el km 106, Tingo La Esperanza.', 'metro'],
  ['Cotopaxi', 'Pujilí – La Maná', 'partial', 'Restricciones por deslizamiento en el corredor.', 'metro'],
  ['El Oro', 'Cerro Azul – Paccha', 'closed', 'Deslizamiento y pérdida de calzada en el km 18.', 'metro'],
  ['Esmeraldas', 'Esmeraldas – San Mateo – Viche (E20)', 'partial', 'Pérdida de calzada en Chinca y Chucaple.', 'hora'],
  ['Esmeraldas', 'Esmeraldas – Camarones – El Edén – Colope', 'closed', 'Deslizamiento e inundación tras el desborde de un río.', 'vistazo'],
  ['Los Ríos', 'Babahoyo – Jujan (E25)', 'partial', 'Restricción en el km 55.', 'hora'],
  ['Manabí', 'Canoa – San Vicente', 'closed', 'Deslizamiento en el redondel de Briceño.', 'metro', undefined, 'canoa-san-vicente-briceno-cierre-2026-12-19'],
  ['Manabí', 'E15 · Puente Alcatraz', 'partial', 'El ECU 911 informó paso parcial entre San Vicente y Briceño, a la altura del puente Alcatraz.', 'ecu911Dec30', undefined, 'san-vicente-alcatraz-bridge-damage-2026-12-05'],
  ['Manabí', 'Ayampe · La Rinconada', 'partial', 'Circulación controlada para vehículos livianos.', 'ecu911Dec30'],
  ['Manabí', 'Puerto Cayo – Manta', 'partial', 'Paso parcial por deslizamiento.', 'ecu911Dec30'],
  ['Manabí', 'San José de Chamanga – Pedernales', 'partial', 'Paso parcial por socavón.', 'ecu911Dec30'],
  ['Manabí', 'Tosagua – Bahía', 'partial', 'Paso parcial por socavón.', 'ecu911Dec30'],
  ['Manabí', 'Rocafuerte – Tosagua', 'partial', 'Paso parcial por socavón.', 'ecu911Dec30'],
  ['Manabí', 'Canuto – Calceta', 'partial', 'Paso parcial por socavón.', 'ecu911Dec30'],
  ['Manabí', 'Santa Ana – Olmedo', 'partial', 'Paso parcial por socavón.', 'ecu911Dec30'],
  ['Manabí', 'San Vicente – Chone', 'partial', 'El monitor vial registró paso parcial en el corredor el 20 de diciembre. El corte anterior ubicaba un cierre en Barquero. Falta confirmar el paso y la reparación en ese punto exacto.', 'roadMonitor', undefined, 'san-vicente-chone-barquero-2026-12-19'],
  ['Manabí', 'T de Buenos Aires – Manta', 'closed', 'Deslizamiento cerca del puente El Duende.', 'metro'],
  ['Morona Santiago', 'Y de Patuca – Tiwintza', 'partial', 'El listado general señala paso parcial y especifica un cierre en Yuquianza por pérdida de calzada.', 'metro'],
  ['Pastaza', 'Baños – Puyo', 'partial', 'Restricción en el tramo Río Negro – Mera.', 'vistazo'],
  ['Pichincha', 'Rumisitana – Las Antenas', 'closed', 'Deslizamiento en Nanegalito.', 'hora'],
  ['Santa Elena', 'Ruta del Spondylus', 'partial', 'El parte del 29 de diciembre informó paso parcial en la ruta. El aviso del 23 ubicaba un cierre en Colonche. El nuevo parte no precisa el estado de ese punto ni el de la vía Guayaquil–Salinas.', 'ecu911Dec29Coast'],
  ['Santa Elena', 'E15 · Montañita', 'closed', 'La creciente del río Chicharrón afectó el paso.', 'mit', undefined, 'montanita-e15-cierre-2026-12-18'],
  ['Santo Domingo de los Tsáchilas', 'Alóag – Santo Domingo · km 83', 'partial', 'El corte reportó paso de transporte pesado hasta las 12:00 y de livianos y buses interprovinciales hasta las 18:00.', 'ecu911Dec30'],
]

const ecuavisa = 'https://www.ecuavisa.com/ecuador/lluvias-en-manta-desbordan-dos-rios-y-abren-un-socavon-en-barbasquillo-20261218-0020.html'
const riskReport = 'https://www.gestionderiesgos.gob.ec/wp-content/uploads/2026/12/SitRep_No_153_Lluvias_29082026_al_18122026_16h00.pdf#page=14'

export const mantaRoads = [
  { name: 'Av. de la Cultura', status: 'Cierre indicado', detail: 'El aviso indica calzada inundada tras el desborde del río Burro. Ecuavisa documentó tierra sobre la avenida el 18 de diciembre.', source: ecuavisa, confidence: 'Afectación de la avenida corroborada' },
  { name: 'Av. 4 de Noviembre y calle 102', status: 'Control de tránsito indicado', detail: 'El aviso menciona arena, restos vegetales y presencia policial. Gestión de Riesgos documentó inundaciones en el sector 4 de Noviembre el 18 de diciembre.', source: riskReport, confidence: 'Afectación del sector corroborada' },
  { name: 'Av. Interbarrial · puente del río Burro', status: 'Control de tránsito indicado', detail: 'El aviso describe inundación y presencia policial para descongestionar el tránsito.' },
  { name: 'Av. Circunvalación · sector Minotauro', status: 'Limpieza indicada', detail: 'El aviso describe tierra en la calzada y maquinaria de limpieza.' },
  { name: 'E15 · Piedra Larga–San Mateo', status: 'Cierre reportado', detail: 'El Ministerio documentó el cierre por deslizamiento el 18 de diciembre e indicó Manta–Colisa como alternativa en ese corte. Confirma su disponibilidad actual con ECU 911.', source: 'https://www.mit.gob.ec/gobierno-nacional-despliega-acciones-en-territorio-ante-las-emergencias-por-las-lluvias/', confidence: 'Cierre del 18 de diciembre corroborado por el Ministerio', incident: 'manta-piedra-larga-deslizamiento-2026-12-18' },
  { name: 'Puente a desnivel · EPAM', status: 'Cierre indicado', detail: 'El aviso señala un cierre por condiciones de riesgo para la circulación.' },
  { name: 'Av. Circunvalación · ingreso a San Juan', status: 'Cierre indicado', detail: 'El aviso atribuye el cierre a un deslizamiento.' },
  { name: 'Av. 4 de Noviembre · sector Gran Akí', status: 'Posible socavón descartado en el aviso', detail: 'Según el aviso, la inspección descartó el socavón. La condición de circulación requiere consulta actualizada.' },
  { name: 'Vía Barbasquillo', status: 'Cierre reportado', detail: 'El 18 de diciembre, El Telégrafo documentó un bloqueo por un socavón.', source: 'https://www.eltelegrafo.com.ec/noticias/fenomeno-el-ninio-2026/242/lluvias-manta-desbordamiento-rio-burro-socavon-barbasquillo', confidence: 'Bloqueo corroborado en el reporte del 18 de diciembre', incident: 'manta-barbasquillo-socavon-2026-12-18' },
]
