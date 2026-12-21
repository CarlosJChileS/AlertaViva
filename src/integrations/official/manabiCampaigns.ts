import type { Province } from '../ecuador'

export const campaignCategories = {
  meals: 'Comida solidaria',
  donations: 'Centros de acopio',
  coordination: 'Campañas por coordinar',
  health: 'Salud y brigadas',
  services: 'Servicios sin costo',
  utilities: 'Agua y alcantarillado',
} as const

export type CampaignCategory = keyof typeof campaignCategories

export type Campaign = {
  category: CampaignCategory
  name: string
  location?: string
  details: string
  schedule?: string
  endsAt?: string
  contact?: { label: string; url: string }
  source?: { label: string; url: string }
  reportedOn?: string
  publicPhone?: string
  directionsAddress?: string
  mapIncidentId?: string
  province?: Province['name'] | 'Ecuador'
}

// Community notices supplied for the December 2026 response, pending confirmation by organizers.
export const manabiCampaigns: Campaign[] = [
  { category: 'meals', name: 'Almuerzos Solidarios · Manta Solidaria', location: 'Las Acacias, calle 17 entre avenidas 30 y 35', details: 'Solicitan agua, alimentos no perecibles, desechables, carpas y voluntariado.' },
  { category: 'meals', name: 'Hotel Marina Breeze', location: 'Sector Mediterráneo, vía a San Mateo, calle 3', details: 'Solicitan atún, arroz, verduras y desechables. Meta anunciada de 200 platos.' },
  { category: 'meals', name: 'VIGACEN (matriz)', location: 'Eloy Alfaro, avenida 213 n.º 506', details: 'Punto comunitario de preparación de comida caliente.' },
  { category: 'meals', name: 'Club Rotaract de Manta', details: 'Solicitan pollo, arroz, verduras, aceite, desechables y aportes para cocinar. Coordina antes de entregar.' },
  { category: 'meals', name: 'Acopio Solidario Manta', details: 'Cocinan para los refugios. Solicitan alimentos no perecibles y agua. Coordina antes de entregar.' },

  { category: 'donations', name: 'Centro Pastoral La Merced', location: 'Centro de Manta, calle 13 y avenida 7, portón naranja', details: 'Punto de recepción de donaciones.', schedule: 'Desde el 19 de diciembre, 10:00 a 12:00 y 15:00 a 17:00.' },
  { category: 'donations', name: 'Patronato Municipal', location: 'Avenida de la Cultura', details: 'Solicitan alimentos no perecibles, ropa, calzado, agua y artículos de higiene.', schedule: 'De lunes a viernes, 08:00 a 17:00.' },
  { category: 'donations', name: 'ULEAM (puertas 1 y 3)', location: 'Avenida Circunvalación, El Faro', details: 'Solicitan víveres, ropa limpia, cobijas, agua y pañales.',
    contact: { label: 'Directorio ULEAM · central 05 262 0288', url: 'https://www.uleam.edu.ec/wp-content/uploads/2017/08/guia-telefonica-uleam-2017.pdf#page=1' } },
  { category: 'donations', name: 'Mall del Pacífico', location: 'Avenida Malecón', details: 'Solicitan alimentos no perecibles y artículos de higiene.', schedule: 'El afiche indica de 10:00 a 21:00. Confirma la recepción antes de ir.',
    contact: { label: 'Contacto oficial de Mall del Pacífico', url: 'https://malldelpacifico.com.ec/contactos/' } },
  { category: 'donations', name: 'Fundación Río Manta', location: 'Miraflores, junto a la U. E. Luis Espinoza Martínez', details: 'Solicitan víveres e insumos. Horario por confirmar.' },
  { category: 'donations', name: 'Punto Costa Azul', location: 'Las Marías 1', details: 'Solicitan arroz, enlatados, granos, aceite, ropa y cobijas.' },
  { category: 'donations', name: 'Club Rotario de Manta', location: 'Calle 15 y avenida 18', details: 'Solicitan ropa, alimentos, sábanas, colchones, kits de limpieza y medicinas para albergues.' },
  { category: 'donations', name: 'Unidad Educativa Israel', details: 'Solicitan clasificar los aportes por edades. Dirección por confirmar.', schedule: '19 de diciembre, 12:00 a 16:00. 20 de diciembre, 08:00 a 14:00.', endsAt: '2026-12-20T14:00:00-05:00' },

  {
    category: 'coordination', name: 'Jóvenes de Manabí · voluntariado para limpiar viviendas',
    location: 'Manta, Manabí · punto de encuentro por confirmar',
    details: 'El afiche solicita voluntarios para retirar lodo y limpiar viviendas afectadas. Pide botas, guantes, palas y escobas. También enumera agua, pañales, medicamentos de primera necesidad, alimentos no perecibles y artículos de higiene y limpieza.',
    schedule: 'Convocatoria comunitaria. Lugar, horario y disponibilidad de la brigada pendientes de confirmación.',
  },
  {
    category: 'coordination', name: 'Donación de juguetes para niñas y niños de Manta',
    location: 'Manta, Manabí · entrega por coordinar',
    details: 'El afiche pide juguetes para niñas y niños afectados por las inundaciones de Manta.',
    schedule: 'Convocatoria comunitaria. Punto de recepción y horario pendientes de confirmación.',
  },
  {
    category: 'coordination', name: 'Miraflores · pedido de insumos de primeros auxilios',
    location: 'Barrio Miraflores, Manta · zona beneficiaria',
    details: 'Un afiche comunitario solicita repelentes, paracetamol, alcohol, botiquines y otros artículos de primera necesidad para familias afectadas por las lluvias del 18 de diciembre.',
    schedule: 'Vigencia y recepción pendientes de confirmación. Para entregar medicamentos, consulta primero al MSP o al punto receptor.',
    mapIncidentId: 'miraflores-insumos-primeros-auxilios-2026-12-20',
  },
  { category: 'coordination', name: 'Colecta de ropa y fondos de San Pedro', location: 'San Pedro', details: 'Solicitan ropa infantil y de adultos, y aportes para preparar comida.' },
  { category: 'coordination', name: 'San Eloy Existe y MGTL Manabí', location: 'San Eloy, Montecristi', details: 'Solicitan agua, no perecibles, ropa limpia, artículos de aseo, pañales, medicinas básicas y alimento para mascotas.' },
  { category: 'coordination', name: 'Todos por Manta', details: 'Solicitan víveres y artículos de aseo.', schedule: 'Recogida y distribución anunciada para el 20 de diciembre.', endsAt: '2026-12-21T00:00:00-05:00' },
  { category: 'coordination', name: 'Recolecta de ayuda', details: 'Solicitan víveres, alimento para mascotas, ropa y aportes.' },
  { category: 'coordination', name: 'Recolecta por las inundaciones', details: 'Solicitan toallitas, ropa, medicamentos y alimentos no perecibles.' },

  { category: 'health', name: 'Clínica Los Esteros · Misión Fuente de Salvación', location: 'Calle 15 y avenida 16', details: 'Jornada anunciada con pediatría, ginecología, psicología y medicina general gratuitas.', schedule: '19 de diciembre, 15:00 a 18:00.', endsAt: '2026-12-19T18:00:00-05:00' },
  { category: 'health', name: 'Brigada · Centro Ecográfico Santa Marta', location: 'Salida en bus desde calle 14 entre avenidas 31 y 32', details: 'Jornada anunciada con atención general y ecografías.', schedule: 'Salida anunciada el 20 de diciembre a las 08:00.', endsAt: '2026-12-20T08:00:00-05:00' },
  { category: 'health', name: 'Consultorio Médico San Miguel', location: 'Calle 309 y avenida 226', details: 'Anuncian triaje y atención básica. Solicitan medicinas y artículos de higiene.', schedule: '19 y 20 de diciembre, 08:00 a 16:00.', endsAt: '2026-12-20T16:00:00-05:00' },
  { category: 'health', name: 'ESSOF', details: 'Anuncian atención médica gratuita para familias afectadas. Requiere coordinación previa.' },
  { category: 'health', name: 'Acopio de medicinas · vía Interbarrial', location: 'Entrada a Almesa, frente al taller AC Frío', details: 'Solicitan medicamentos, insumos médicos, aportes y vehículos para transportar la ayuda.' },
  { category: 'health', name: 'Acopio de medicinas · Eloy Alfaro', location: 'Sector Tía de Cuba, Eloy Alfaro', details: 'Solicitan medicamentos, insumos médicos, aportes y vehículos para transportar la ayuda.' },

  { category: 'services', name: 'Gasolinera La Pochita', details: 'Anuncian baños y duchas gratis para personas afectadas por el lodo. Dirección y horario por confirmar.' },
  { category: 'services', name: 'Octopus Multiservices S.A.S.', details: 'Anuncian lavado gratuito de colchones para familias afectadas. El afiche pide coordinar por WhatsApp con el negocio antes de llevar el colchón.' },
  { category: 'services', name: 'Serinsa SA y NavaCool', details: 'Anuncian reparaciones gratuitas de electrodomésticos de línea blanca. Buscan técnicos y empresas de climatización que se sumen. Confirma dónde se recibe el equipo.' },
  { category: 'services', name: 'Clínica Veterinaria PelucaPets', location: 'Calle 25 y avenida Flavio Reyes', details: 'Anuncian atención gratuita para mascotas afectadas.', schedule: 'Jornada anunciada para el 19 de diciembre.', endsAt: '2026-12-20T00:00:00-05:00' },
  { category: 'services', name: 'Playeritos', location: 'Calle 12 y avenida 25, antiguo colegio TOHALI', details: 'Anuncian quiromasajes, rehabilitación y revisión física sin costo.', schedule: '22 al 25 de diciembre, 10:00 a 14:00.', endsAt: '2026-12-25T14:00:00-05:00' },
  {
    category: 'services', province: 'Ecuador', name: 'Agendamiento de citas en centros de salud del MSP', location: 'Atención telefónica nacional',
    details: 'Llama al 171 y elige la opción 1 para agendar una cita en un centro de salud del Ministerio de Salud Pública.',
    publicPhone: '171', source: { label: 'MSP · Agendamiento de citas médicas', url: 'https://www.salud.gob.ec/agendamiento-de-citas-medicas/' },
  },
  {
    category: 'services', province: 'Ecuador', name: 'Apoyo psicológico telefónico del MSP', location: 'Atención telefónica nacional',
    details: 'Llama al 171 y elige la opción 6 para recibir apoyo psicológico en una crisis. La llamada y la atención son gratuitas.',
    publicPhone: '171', source: { label: 'MSP · Atención por la línea 171', url: 'https://www.salud.gob.ec/en-el-marco-del-25n-el-msp-activa-243-salas-con-servicio-de-primera-atencion-24-7-y-15-salas-de-primera-acogida-frente-a-la-violencia-de-genero/' },
  },
  {
    category: 'services', name: 'Unidad móvil de salud en San Vicente', location: 'San Vicente · punto de atención por confirmar',
    details: 'Gestión de Riesgos informó la activación de una unidad móvil de salud por las inundaciones. Consulta al municipio por la ubicación y el horario del día.',
    reportedOn: '2026-12-19', source: { label: 'Gestión de Riesgos · Activación de la unidad móvil', url: 'https://www.gestionderiesgos.gob.ec/el-gobierno-nacional-coordina-las-operaciones-de-busqueda-rescate-y-atencion-a-la-poblacion-afectada-en-manabi/' },
  },
  {
    category: 'services', name: 'Orientación para ayuda de arriendo en San Vicente', location: 'San Vicente · Puesto de Mando Unificado',
    details: 'El Ministerio de Infraestructura y Tecnología informó que el puesto recibió documentación de familias afectadas para tramitar el incentivo de arriendo. Confirma la sede, el horario y los requisitos antes de ir.',
    reportedOn: '2026-12-17', source: { label: 'MIT · Atención para el incentivo de arrendamiento', url: 'https://www.mit.gob.ec/mas-soluciones-habitacionales-y-atencion-directa-para-las-familias-de-manabi/' },
  },
]
