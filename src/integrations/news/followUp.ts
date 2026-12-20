export const followUpLabels = {
  unknown: 'Sin seguimiento confirmado',
  responding: 'Atención reportada',
  partial: 'Solución parcial reportada',
  resolved: 'Resolución confirmada',
} as const

type FollowUp = {
  status: Exclude<keyof typeof followUpLabels, 'unknown'>
  date: string
  action: string
  source: { label: string; url: string }
}

const followUps: Readonly<Partial<Record<string, FollowUp>>> = {
  'e15-ayampe-la-rinconada-closure-2026-12-08': {
    status: 'resolved',
    date: '2026-12-10',
    action: 'El MIT informó que retiró la palizada y restableció la circulación en el sector Ayampe. El comunicado confirma ese tramo con fecha del 10 de diciembre. Consulta el estado vial antes de viajar por el corredor.',
    source: {
      label: 'Comunicado del MIT sobre los trabajos en Ayampe',
      url: 'https://www.mit.gob.ec/gobierno-nacional-activa-acciones-de-respuesta-y-prevencion-ante-las-afectaciones-por-lluvias/',
    },
  },
  'tosagua-bahia-road-subsidence-2026-12-10': {
    status: 'partial',
    date: '2026-12-10',
    action: 'El paso estaba restringido por el socavón según el reporte del 10 de diciembre. Sigue pendiente confirmar la reparación y la circulación actual.',
    source: {
      label: 'Estado vial de ECU 911 Zona 4',
      url: 'https://x.com/ECU911PVO/status/2130990492191949039',
    },
  },
  'junin-portoviejo-road-closure-2026-12-09': {
    status: 'responding',
    date: '2026-12-10',
    action: 'El parte del MIT registró trabajos de estabilización en el cerro de Junín. La reapertura completa sigue por confirmar.',
    source: {
      label: 'Parte vial del MIT del 10 de diciembre',
      url: 'https://www.mit.gob.ec/wp-content/uploads/downloads/2026/12/RVE_JUE10DIC.pdf#page=4',
    },
  },
}

export function getNewsFollowUp(id: string) {
  return followUps[id]
}
