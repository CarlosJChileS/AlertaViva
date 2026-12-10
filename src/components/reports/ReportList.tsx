import type { Report } from '@/lib/alertaviva'
import { StatePanel } from '@/components/ui/StatePanel'
import { ReportCard } from '@/components/reports/ReportCard'

type ReportListProps = {
  reports: Report[]
  loading?: boolean
  error?: string | null
  offline?: boolean
  emptyTitle?: string
  emptyDescription?: string
  confirmedIds?: Set<string>
  canConfirm?: boolean | ((report: Report) => boolean)
  confirmingId?: string | null
  onConfirm?: (reportId: string) => void
  renderActions?: (report: Report) => React.ReactNode
}

export function ReportList({
  reports,
  loading = false,
  error = null,
  offline = false,
  emptyTitle = 'No hay reportes todavía',
  emptyDescription = 'Cuando la comunidad publique alertas, aparecerán aquí.',
  confirmedIds,
  canConfirm = false,
  confirmingId = null,
  onConfirm,
  renderActions,
}: ReportListProps) {
  if (offline && reports.length === 0) {
    return (
      <StatePanel
        kind="offline"
        title="Sin conexión"
        description="No pudimos cargar reportes. Revisa tu red e inténtalo de nuevo."
      />
    )
  }

  if (loading && reports.length === 0) {
    return (
      <StatePanel
        kind="loading"
        title="Cargando reportes"
        description="Estamos trayendo las alertas más recientes de tu zona."
      />
    )
  }

  if (error && reports.length === 0) {
    return (
      <StatePanel
        kind="error"
        title="No se pudieron cargar los reportes"
        description={error}
      />
    )
  }

  if (!loading && !error && reports.length === 0) {
    return (
      <StatePanel
        kind="empty"
        title={emptyTitle}
        description={emptyDescription}
      />
    )
  }

  return (
    <div className="stack" role="list">
      {error ? (
        <StatePanel
          kind="error"
          title="Actualización incompleta"
          description={error}
        />
      ) : null}
      {reports.map((report) => (
        <div key={report.id} role="listitem">
          <ReportCard
            report={report}
            confirmed={confirmedIds?.has(report.id)}
            canConfirm={typeof canConfirm === 'function' ? canConfirm(report) : canConfirm}
            confirming={confirmingId === report.id}
            onConfirm={onConfirm}
            actions={renderActions?.(report)}
          />
        </div>
      ))}
    </div>
  )
}
