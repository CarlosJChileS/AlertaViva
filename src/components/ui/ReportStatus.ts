import type { ReportStatus } from '@/lib/alertaviva'

export const reportStatusLabels: Record<ReportStatus, string> = {
  pending: 'Pendiente',
  corroborated: 'Corroborado',
  verified: 'Verificado',
  resolved: 'Resuelto',
  rejected: 'Rechazado',
}
