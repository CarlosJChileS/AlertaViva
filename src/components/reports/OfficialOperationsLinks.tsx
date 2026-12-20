import { formatSourceTime, usePublicSnapshot } from '@/integrations/usePublicSnapshot'
import type { ProvinceImpactSnapshot } from '@/integrations/official/provinceImpacts'

export type ShelterReportRow = { province: string; place: string; name: string; openedOn: string; closedOn?: string; people?: number; source: string }
type Reports = {
  roads: { title: string; url: string } | null
  shelters: { title: string; url: string; roster: { cut: string; active: ShelterReportRow[]; closed: ShelterReportRow[] } | null; impacts?: ProvinceImpactSnapshot | null } | null
  checkedAt: number
}

async function loadReports(signal: AbortSignal): Promise<Reports> {
  const response = await fetch('/api/official-operations', { signal })
  if (!response.ok) throw new Error('No se pudo consultar los cortes oficiales.')
  return response.json()
}

export function useOfficialOperations() {
  return usePublicSnapshot('official-operations', loadReports)
}

export function OfficialOperationsLinks({ kind }: { kind: 'roads' | 'shelters' }) {
  const { status, snapshot } = useOfficialOperations()
  const data = snapshot?.data
  const item = data?.[kind]
  const portal = kind === 'roads' ? 'https://www.mit.gob.ec/' : 'https://www.gestionderiesgos.gob.ec/sitrep-eventos-de-lluvias-por-alerta-roja/'
  return <div className="field__hint">
    <strong>{kind === 'roads' ? 'Parte vial del MIT' : 'Informe nacional de Gestión de Riesgos'}</strong>
    <p>{item ? <a href={item.url} target="_blank" rel="noreferrer">{item.title}</a>
      : <a href={portal} target="_blank" rel="noreferrer">Consultar el índice oficial</a>}</p>
    <p>{status === 'offline' ? 'Sin conexión. ' : status === 'error' || (data && !item) ? 'La fuente no respondió en la última consulta. ' : ''}
      {item && data && <>Índice consultado el {formatSourceTime(data.checkedAt)}. </>}
      {kind === 'shelters' && data?.shelters?.roster
        ? ` El corte del ${data.shelters.roster.cut} registra ${data.shelters.roster.active.length} alojamientos activos y ${data.shelters.roster.closed.length} cierres acumulados. El directorio consulta el informe cada hora.`
        : ' Los enlaces se consultan cada hora. Las fichas conservan sus fechas de verificación.'}</p>
  </div>
}
