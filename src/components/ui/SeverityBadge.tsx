import type { ReportSeverity } from '@/lib/alertaviva'

const labels: Record<ReportSeverity, string> = {
  low: 'Baja',
  medium: 'Media',
  high: 'Alta',
  critical: 'Crítica',
}

type SeverityBadgeProps = {
  severity: ReportSeverity
  className?: string
}

export function SeverityBadge({ severity, className = '' }: SeverityBadgeProps) {
  return (
    <span className={`badge badge--${severity} ${className}`.trim()} title={`Gravedad ${labels[severity]}`}>
      {labels[severity]}
    </span>
  )
}
