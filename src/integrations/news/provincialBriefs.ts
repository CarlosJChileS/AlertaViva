import type { ManabiNewsItem } from './manabi'

export type ProvincialBrief = Omit<ManabiNewsItem, 'latitude' | 'longitude'> & { province: string }

export const provincialBriefs: readonly ProvincialBrief[] = [
  {
    id: 'manabi-impacto-pecuario-2026-12-18',
    title: 'Balance oficial de animales afectados por las lluvias en Manabí',
    summary: 'Gestión de Riesgos reportó 705 animales afectados y 1.857 animales muertos en Manabí entre el 29 de agosto y el 18 de diciembre. Las cifras corresponden al impacto pecuario acumulado en la provincia. El informe no desglosa cuántos eran perros.',
    category: 'rain',
    origin: 'official',
    canton: 'Balance provincial',
    province: 'Manabí',
    eventDate: '',
    publishedAt: '2026-12-18T16:09:00-05:00',
    sources: [{
      label: 'SNGR · Informe de situación 153, página 4',
      url: 'https://www.gestionderiesgos.gob.ec/wp-content/uploads/2026/12/SitRep_No_153_Lluvias_29082026_al_18122026_16h00.pdf#page=4',
    }],
  },
]
