import { CloudRainWind } from 'lucide-react'
import { SourceStatus } from '@/components/ui/SourceStatus'
import { usePublicSnapshot } from '../usePublicSnapshot'
import { countRecentRainfallReports, rainfallUrl } from './risk'

export function RainfallStatus() {
  const { snapshot, status, retry } = usePublicSnapshot('rainfall-cz4', countRecentRainfallReports)

  return <section className="panel stack" aria-label="Monitoreo de lluvias CZ4">
    <h2 className="panel__title"><CloudRainWind size={22} aria-hidden="true" /> Monitoreo de lluvias CZ4</h2>
    <p className="field__hint">Cobertura del registro oficial de la Zona 4.</p>
    {snapshot && <p><strong className="source-reading">{snapshot.data.toLocaleString('es-EC')}</strong> registros de los siete días anteriores a la consulta.</p>}
    <SourceStatus status={status} checkedAt={snapshot?.checkedAt} retry={retry} />
    <a className="field__hint" href={rainfallUrl} target="_blank" rel="noreferrer">Fuente Gestión de Riesgos de Ecuador</a>
    {status === 'error' && <a className="inline-action" href="https://www.gestionderiesgos.gob.ec/sitrep-eventos-de-lluvias-por-alerta-roja/" target="_blank" rel="noreferrer">Consultar los informes nacionales de lluvias</a>}
  </section>
}
