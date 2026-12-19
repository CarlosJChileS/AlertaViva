import type { ManabiNewsItem } from './manabi'

const nationalReport = 'https://www.gestionderiesgos.gob.ec/wp-content/uploads/2026/12/SitRep_No_153_Lluvias_29082026_al_18122026_16h00.pdf'

export const ecuadorNews: readonly ManabiNewsItem[] = [
  {
    id: 'atacames-desbordamiento-2026-12-18',
    title: 'Desbordamientos e inundaciones en Atacames',
    summary: 'Gestión de Riesgos registró un desbordamiento en la cabecera cantonal el 18 de diciembre. La cobertura local reportó inundaciones en Nueva Esperanza, Miraflores y otros sectores. El marcador sitúa la ciudad como referencia.',
    category: 'overflow',
    origin: 'official',
    canton: 'Atacames',
    province: 'Esmeraldas',
    latitude: 0.86903,
    longitude: -79.84806,
    eventDate: '2026-12-18',
    publishedAt: '2026-12-18',
    relevanceThrough: '2026-12-25',
    sources: [
      { label: 'SNGR · reporte nacional', url: `${nationalReport}#page=1` },
      { label: 'Extra · sectores afectados', url: 'https://www.extra.ec/noticia/ecuador/lluvias-desbordan-rios-e-inundan-barrios-atacames-deslaves-afectan-via-e15-171343.html' },
      { label: 'Localidad de Atacames · Geodatos', url: 'https://www.geodatos.net/coordenadas/ecuador/atacames' },
    ],
  },
  {
    id: 'daule-laurel-inundacion-2026-12-19',
    title: 'Vías anegadas en El Laurel, Daule',
    summary: 'ECU 911 reportó acumulación de agua cerca del malecón y en el acceso a la parroquia El Laurel tras el aumento del nivel del río. El marcador representa la localidad. Consulta el estado vial antes de circular.',
    category: 'flood',
    canton: 'Daule · El Laurel',
    province: 'Guayas',
    latitude: -1.78381,
    longitude: -79.90966,
    eventDate: '2026-12-19',
    publishedAt: '2026-12-19',
    relevanceThrough: '2026-12-20',
    sources: [
      { label: 'Primicias · reporte de videovigilancia de ECU 911', url: 'https://www.primicias.ec/sociedad/esmeraldas-manabi-guayas-lluvias-pronosticos-fenomeno-elnino-fuerte-133419/' },
      { label: 'Localidad de El Laurel · OpenStreetMap/Mapcarta', url: 'https://mapcarta.com/19655352' },
    ],
  },
  {
    id: 'babahoyo-vias-anegadas-2026-12-18',
    title: 'Nuevas anegaciones viales en Babahoyo',
    summary: 'El informe provincial del 18 de diciembre documentó que sectores de Babahoyo volvieron a anegarse de madrugada. Al corte del informe había paso parcial en las vías descritas. El marcador sitúa la ciudad como referencia.',
    category: 'road',
    origin: 'official',
    canton: 'Babahoyo',
    province: 'Los Ríos',
    latitude: -1.80217,
    longitude: -79.53443,
    eventDate: '2026-12-18',
    publishedAt: '2026-12-18T17:05:00-05:00',
    relevanceThrough: '2026-12-19',
    sources: [
      { label: 'SNGR · reporte de Los Ríos', url: 'https://www.gestionderiesgos.gob.ec/wp-content/uploads/2026/12/SitRep_No_48_Lluvias_Los_Rios_29082026_al_18122026_17h04-1.pdf#page=7' },
      { label: 'Ubicación de Babahoyo · OpenStreetMap/Mapcarta', url: 'https://mapcarta.com/es/Babahoyo' },
      { label: 'Consulta de vías · ECU 911', url: 'https://www.ecu911.gob.ec/consulta-de-vias/' },
    ],
  },
]
