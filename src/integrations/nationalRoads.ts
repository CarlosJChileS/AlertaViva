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
} as const

export const roadStatuses = { closed: 'Cierre reportado', partial: 'Paso parcial reportado' } as const

type RoadNotice = readonly [
  province: string, road: string, status: keyof typeof roadStatuses, detail: string,
  source: keyof typeof roadSources, alternate?: string, incident?: string,
]

// Dated snapshots. Each status applies to the location and cut shown by its source.
export const nationalRoads: readonly RoadNotice[] = [
  ['Azuay', 'Cuenca – Girón – Pasaje – Machala', 'partial', 'Mantenimiento vial en varios tramos.', 'metro'],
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
  ['Manabí', 'Machalilla – Ayampe – límite con Santa Elena', 'closed', 'Socavón en el corredor.', 'metro'],
  ['Manabí', 'San Vicente – Chone', 'closed', 'Corte a la altura de Barquero.', 'metro'],
  ['Manabí', 'T de Buenos Aires – Manta', 'closed', 'Deslizamiento cerca del puente El Duende.', 'metro'],
  ['Morona Santiago', 'Y de Patuca – Tiwintza', 'partial', 'El listado general señala paso parcial y especifica un cierre en Yuquianza por pérdida de calzada.', 'metro'],
  ['Pastaza', 'Baños – Puyo', 'partial', 'Restricción en el tramo Río Negro – Mera.', 'vistazo'],
  ['Pichincha', 'Rumisitana – Las Antenas', 'closed', 'Deslizamiento en Nanegalito.', 'hora'],
  ['Santa Elena', 'E15 · Montañita', 'closed', 'La creciente del río Chicharrón afectó el paso.', 'mit'],
  ['Santo Domingo de los Tsáchilas', 'Alóag – Santo Domingo', 'partial', 'El corredor tiene restricciones y un cierre en el km 83, entre Unión del Toachi y Santo Domingo.', 'metro', 'Santo Domingo – Las Mercedes – Los Bancos'],
]
