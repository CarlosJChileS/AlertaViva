import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  getProfile,
  getSession,
  listReports,
  moderateReport,
  reportStatuses,
  subscribeReports,
  type Profile,
  type Report,
  type ReportStatus,
} from '@/lib/alertaviva'
import { ReportList } from '@/components/reports/ReportList'
import { StatePanel } from '@/components/ui/StatePanel'

const statusLabels: Record<ReportStatus, string> = {
  pending: 'Pendiente',
  corroborated: 'Corroborado',
  verified: 'Verificado',
  resolved: 'Resuelto',
  rejected: 'Rechazado',
}

const moderationTargets: ReportStatus[] = reportStatuses.filter(
  (status) => status !== 'pending',
)

export function ModerationPage() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [authorized, setAuthorized] = useState<boolean | null>(null)
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [offline, setOffline] = useState(!navigator.onLine)
  const [moderatingId, setModeratingId] = useState<string | null>(null)

  useEffect(() => {
    const syncOnline = () => setOffline(!navigator.onLine)
    window.addEventListener('online', syncOnline)
    window.addEventListener('offline', syncOnline)
    return () => {
      window.removeEventListener('online', syncOnline)
      window.removeEventListener('offline', syncOnline)
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    async function bootstrap() {
      setLoading(true)
      setError(null)
      try {
        const session = await getSession()
        if (!session?.user) {
          if (!cancelled) {
            setAuthorized(false)
            setProfile(null)
            setReports([])
          }
          return
        }

        const nextProfile = await getProfile(session.user.id)
        const allowed =
          nextProfile?.role === 'moderator' || nextProfile?.role === 'admin'
        if (!cancelled) {
          setProfile(nextProfile)
          setAuthorized(Boolean(allowed))
        }

        if (!allowed) return

        const data = await listReports()
        if (!cancelled) setReports(data)
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'No se pudo cargar la gestión.')
          setAuthorized(false)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void bootstrap()

    const unsubscribe = subscribeReports(() => {
      void (async () => {
        try {
          const data = await listReports()
          if (!cancelled) setReports(data)
        } catch {
          /* silencioso en resincro */
        }
      })()
    })

    return () => {
      cancelled = true
      unsubscribe()
    }
  }, [])

  async function handleModerate(reportId: string, status: ReportStatus) {
    setModeratingId(reportId)
    setError(null)
    setSuccess(null)
    try {
      await moderateReport(reportId, status)
      setReports((prev) =>
        prev.map((report) => (report.id === reportId ? { ...report, status } : report)),
      )
      setSuccess(`Reporte actualizado a «${statusLabels[status]}».`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo moderar el reporte.')
    } finally {
      setModeratingId(null)
    }
  }

  if (loading && authorized === null) {
    return (
      <StatePanel
        kind="loading"
        title="Verificando permisos"
        description="Comprobando si tu cuenta puede gestionar reportes…"
      />
    )
  }

  if (!authorized) {
    return (
      <div className="page">
        <section className="section">
          <h1 className="section__title">Gestión de reportes</h1>
          <StatePanel
            kind="error"
            title="Acceso restringido"
            description="Solo moderación o administración pueden cambiar el estado de los reportes."
            action={
              <Link className="button button--secondary" to="/perfil">
                Revisar perfil
              </Link>
            }
          />
        </section>
      </div>
    )
  }

  return (
    <div className="page">
      <section className="section">
        <h1 className="section__title">Gestión de reportes</h1>
        <p className="section__subtitle">
          Rol activo: {profile?.role === 'admin' ? 'Administración' : 'Moderación'}. Valida,
          resuelve o rechaza alertas con cuidado.
        </p>
      </section>

      {offline ? (
        <StatePanel
          kind="offline"
          title="Sin conexión"
          description="La moderación requiere red para aplicar cambios."
        />
      ) : null}

      <ReportList
        reports={reports}
        loading={loading}
        error={error}
        offline={offline}
        emptyTitle="No hay reportes para gestionar"
        emptyDescription="Cuando la ciudadanía publique alertas, podrás moderarlas aquí."
        renderActions={(report) => (
          <div className="button-row" aria-label={`Moderar reporte ${report.id}`}>
            {moderationTargets.map((status) => (
              <button
                key={status}
                type="button"
                className={`button ${status === 'rejected' ? 'button--danger' : 'button--secondary'}`}
                disabled={moderatingId === report.id || offline || report.status === status}
                onClick={() => void handleModerate(report.id, status)}
              >
                {moderatingId === report.id ? 'Aplicando…' : statusLabels[status]}
              </button>
            ))}
          </div>
        )}
      />

      {success ? (
        <StatePanel kind="success" title="Moderación aplicada" description={success} />
      ) : null}
    </div>
  )
}
