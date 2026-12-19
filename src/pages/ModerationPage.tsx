import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ClipboardCheck } from 'lucide-react'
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
import { ReportEvidence } from '@/components/reports/ReportEvidence'
import { NewsReviewPanel } from '@/components/reports/NewsReviewPanel'
import { AdminRoleForm } from '@/components/auth/AdminRoleForm'
import { categoryLabel } from '@/components/ui/CategoryLabel'
import { reportStatusLabels } from '@/components/ui/ReportStatus'
import { StatePanel } from '@/components/ui/StatePanel'

const moderationTargets = ['verified', 'resolved', 'rejected', 'pending'] as const

export function ModerationPage() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [userId, setUserId] = useState<string | null>(null)
  const [checking, setChecking] = useState(true)
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [offline, setOffline] = useState(!navigator.onLine)
  const [moderatingId, setModeratingId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<ReportStatus | ''>('')
  const authorized = profile?.role === 'moderator' || profile?.role === 'admin'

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
      try {
        const session = await getSession()
        const nextProfile = session ? await getProfile(session.user.id) : null
        if (!cancelled) {
          setUserId(session?.user.id ?? null)
          setProfile(nextProfile)
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'No se pudo comprobar tu acceso.')
      } finally {
        if (!cancelled) setChecking(false)
      }
    }
    void bootstrap()
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    if (!authorized) return
    let sequence = 0
    async function load() {
      const request = ++sequence
      try {
        const data = await listReports()
        if (request === sequence) setReports(data)
      } catch (err) {
        if (request === sequence) setError(err instanceof Error ? err.message : 'No se pudo cargar la gestión.')
      } finally {
        if (request === sequence) setLoading(false)
      }
    }
    void load()
    const unsubscribe = subscribeReports(load)
    return () => {
      ++sequence
      unsubscribe()
    }
  }, [authorized])

  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('es-EC')
    return reports.filter((report) => (!statusFilter || report.status === statusFilter) && (
      !query || [report.description, report.city, report.region, categoryLabel(report.category)]
        .some((value) => value?.toLocaleLowerCase('es-EC').includes(query))
    ))
  }, [reports, search, statusFilter])

  async function handleModerate(report: Report, status: ReportStatus) {
    if (!authorized || !userId || report.user_id === userId || moderatingId || !navigator.onLine) return
    setModeratingId(report.id)
    setError(null)
    setSuccess(null)
    try {
      await moderateReport(report.id, status)
      const appliedStatus = status === 'pending' && report.confirmation_count > 0 ? 'corroborated' : status
      setReports((previous) => previous.map((entry) => entry.id === report.id ? { ...entry, status: appliedStatus } : entry))
      setSuccess(`Reporte actualizado a «${reportStatusLabels[appliedStatus]}».`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo moderar el reporte.')
    } finally {
      setModeratingId(null)
    }
  }

  if (checking) {
    return <StatePanel kind="loading" title="Verificando permisos" description="Comprobando el acceso a gestión…" />
  }

  if (!authorized) {
    return (
      <div className="page">
        <h1 className="section__title">Gestión de reportes</h1>
        <StatePanel
          kind="error"
          title={error ? 'No se pudo comprobar el acceso' : 'Acceso restringido'}
          description={error ?? 'La gestión está disponible para moderación y administración.'}
          action={<Link className="button button--secondary" to="/perfil">Revisar perfil</Link>}
        />
      </div>
    )
  }

  const pending = reports.filter(({ status }) => status === 'pending' || status === 'corroborated').length
  const corroborated = reports.filter(({ confirmation_count }) => confirmation_count > 0).length
  const active = reports.filter(({ status }) => status !== 'rejected' && status !== 'resolved').length

  return (
    <div className="page">
      <section className="section page-intro">
        <span className="page-intro__icon"><ClipboardCheck size={24} aria-hidden="true" /></span>
        <h1 className="section__title">Gestión de reportes</h1>
        <p className="section__subtitle">
          {profile?.role === 'admin' ? 'Administración' : 'Moderación'} · Revisa alertas y su evolución.
        </p>
      </section>

      {!loading && (
        <dl className="metric-grid" aria-label="Resumen de reportes">
          <div className="panel"><dt>Activos</dt><dd>{active}</dd></div>
          <div className="panel"><dt>En revisión</dt><dd>{pending}</dd></div>
          <div className="panel"><dt>Con corroboraciones</dt><dd>{corroborated}</dd></div>
        </dl>
      )}

      {offline && <StatePanel kind="offline" title="Sin conexión" description="La moderación requiere conexión." />}
      {success && <StatePanel kind="success" title="Moderación aplicada" description={success} />}
      {profile?.role === 'admin' && userId && <AdminRoleForm currentUserId={userId} offline={offline} />}
      <NewsReviewPanel offline={offline} />

      <div className="map-filters" aria-label="Buscar y filtrar reportes">
        <label className="field">
          <span className="field__label">Buscar reportes</span>
          <input className="input" type="search" placeholder="Descripción, categoría o ubicación" value={search} onChange={(event) => setSearch(event.target.value)} />
        </label>
        <label className="field">
          <span className="field__label">Filtrar por estado</span>
          <select className="select" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as ReportStatus | '')}>
            <option value="">Todos los estados</option>
            {reportStatuses.map((status) => <option key={status} value={status}>{reportStatusLabels[status]}</option>)}
          </select>
        </label>
      </div>

      <ReportList
        reports={filtered}
        loading={loading}
        error={error}
        offline={offline}
        emptyTitle={search || statusFilter ? 'Sin coincidencias' : 'No hay reportes para gestionar'}
        emptyDescription={search || statusFilter ? 'Prueba otra búsqueda o estado.' : 'Aquí aparecerán las alertas ciudadanas.'}
        renderActions={(report) => (
          <div className="stack moderation-actions" aria-label={`Moderar reporte ${report.id}`}>
            <ReportEvidence reportId={report.id} />
            {report.user_id === userId ? (
              <p className="field__hint">Otro moderador debe revisar este reporte.</p>
            ) : (
              <div className="button-row">
                {moderationTargets
                  .filter((status) => status !== 'pending' || (report.status !== 'pending' && report.status !== 'corroborated'))
                  .map((status) => (
                    <button
                      key={status}
                      type="button"
                      className={`button ${status === 'rejected' ? 'button--danger' : 'button--secondary'}`}
                      disabled={moderatingId !== null || offline || report.status === status}
                      onClick={() => void handleModerate(report, status)}
                    >
                      {status === 'pending' ? 'Reabrir revisión' : reportStatusLabels[status]}
                    </button>
                  ))}
              </div>
            )}
          </div>
        )}
      />
    </div>
  )
}
