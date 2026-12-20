import type { Province } from '../ecuador'

export type ProvinceImpactSnapshot = {
  cut: string
  source: string
  rows: Record<Province['name'], { people: number; events: number }>
}

export const provinceBoundarySource = 'https://arcgis.eeq.com.ec/arcgis/rest/services/Hosted/provincias/FeatureServer/0'
export const fallbackProvinceImpacts: ProvinceImpactSnapshot = {
  cut: '19/12/2026 a las 21:51',
  source: 'https://www.gestionderiesgos.gob.ec/wp-content/uploads/2026/12/SitRep_No_155_Lluvias_29082026_al_19-12-2026_21-h51.pdf#page=4',
  rows: {
    Azuay: { events: 105, people: 580 }, Bolívar: { events: 197, people: 4854 },
    Cañar: { events: 33, people: 53 }, Carchi: { events: 28, people: 218 },
    Chimborazo: { events: 70, people: 323 }, Cotopaxi: { events: 84, people: 425 },
    'El Oro': { events: 226, people: 18741 }, Esmeraldas: { events: 229, people: 51992 },
    Galápagos: { events: 24, people: 8442 }, Guayas: { events: 804, people: 67922 },
    Imbabura: { events: 55, people: 199 }, Loja: { events: 106, people: 4539 },
    'Los Ríos': { events: 361, people: 71329 }, Manabí: { events: 366, people: 64936 },
    'Morona Santiago': { events: 32, people: 64 }, Napo: { events: 21, people: 10 },
    Orellana: { events: 17, people: 145 }, Pastaza: { events: 13, people: 98 },
    Pichincha: { events: 238, people: 551 }, 'Santa Elena': { events: 180, people: 10562 },
    'Santo Domingo de los Tsáchilas': { events: 122, people: 510 }, Sucumbíos: { events: 2, people: 4 },
    Tungurahua: { events: 8, people: 4 }, 'Zamora Chinchipe': { events: 25, people: 159 },
  },
}
