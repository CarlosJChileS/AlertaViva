import type { Report } from '@/lib/alertaviva'
import { CategoryLabel } from '@/components/ui/CategoryLabel'
import { SeverityBadge } from '@/components/ui/SeverityBadge'

const statusLabels: Record<Report['status'], string> = {
  pending: 'Pendiente',
  corroborated: 'Corroborado',
  verified: 'Verificado',
  resolved: 'Resuelto',
  rejected: 'Rechazado',
}

type ReportCardProps = {
  report: Report
  confirmed?: boolean
  canConfirm?: boolean
  confirming?: boolean
  onConfirm?: (reportId: string) => void
  actions?: React.ReactNode
}

function formatWhen(iso: string) {
  try {
    return new Intl.DateTimeFormat('es-EC', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso))
  } catch {
    return iso
  }
}

export function ReportCard({
  report,
  confirmed = false,
  canConfirm = false,
  confirming = false,
  onConfirm,
  actions,
}: ReportCardProps) {
  const place = [report.city, report.region].filter(Boolean).join(', ') || 'Ecuador'

  return (
    <article className="report-card" aria-labelledby={`report-${report.id}-title`}>
      <div className="report-card__meta">
        <SeverityBadge severity={report.severity} />
        <span>{statusLabels[report.status]}</span>
      </div>

      <h3 id={`report-${report.id}-title`} className="panel__title">
        <CategoryLabel category={report.category} />
      </h3>

      <p className="report-card__description">{report.description}</p>

      <div className="report-card__footer">
        <span>
          {place} · {formatWhen(report.created_at)}
        </span>
        <span aria-label={`${report.confirmation_count} confirmaciones`}>
          {report.confirmation_count} confirmaciones
        </span>
      </div>

      <div className="button-row">
        {canConfirm ? (
          <button
            type="button"
            className="button button--secondary"
            disabled={confirmed || confirming}
            onClick={() => onConfirm?.(report.id)}
          >
            {confirmed ? 'Ya confirmaste' : confirming ? 'Confirmando…' : 'Confirmar alerta'}
          </button>
        ) : null}
        {actions}
      </div>
    </article>
  )
}
