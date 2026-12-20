import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { Link, useLocation } from 'react-router-dom'
import { UserRound } from 'lucide-react'
import {
  getProfile,
  getSession,
  onAuthChange,
  signOut,
  type Profile,
} from '@/lib/alertaviva'
import { AuthForm } from '@/components/auth/AuthForm'
import { StatePanel } from '@/components/ui/StatePanel'
import { InstallButton } from '@/components/layout/InstallButton'

const roleLabels: Record<Profile['role'], string> = {
  citizen: 'Ciudadanía',
  moderator: 'Moderación',
  admin: 'Administración',
}

export function ProfilePage() {
  const nextPage = useLocation().state?.returnTo
  const returnAction = nextPage === '/reportar'
    ? { to: '/reportar', label: 'Volver a reportar' }
    : nextPage === '/ayuda' ? { to: '/ayuda', label: 'Volver a Ayuda' }
    : nextPage === '/voluntariado' ? { to: '/voluntariado', label: 'Volver a Voluntariado' } : null
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [offline, setOffline] = useState(!navigator.onLine)
  const [copyStatus, setCopyStatus] = useState('')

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
    let sequence = 0
    let activeUserId: string | null | undefined

    async function hydrate(next: Session | null) {
      if (cancelled) return
      const request = ++sequence
      const userId = next?.user.id ?? null
      if (activeUserId !== userId) {
        activeUserId = userId
        setLoading(Boolean(userId))
        setProfile(null)
        setCopyStatus('')
      }
      setSession(next)
      if (!userId) return

      try {
        const data = await getProfile(userId)
        if (!cancelled && sequence === request) {
          setProfile(data)
          setError(null)
        }
      } catch (err) {
        if (!cancelled && sequence === request) {
          setError(err instanceof Error ? err.message : 'No se pudo cargar el perfil.')
          setProfile(null)
        }
      } finally {
        if (!cancelled && sequence === request) setLoading(false)
      }
    }

    void getSession()
      .then((current) => {
        if (sequence === 0) return hydrate(current)
      })
      .catch((err) => {
        if (!cancelled && sequence === 0) {
          setError(err instanceof Error ? err.message : 'No se pudo leer la sesión.')
          setLoading(false)
        }
      })

    const unsubscribe = onAuthChange((next) => {
      void hydrate(next)
    })

    return () => {
      cancelled = true
      unsubscribe()
    }
  }, [])

  async function handleSignOut() {
    setBusy(true)
    setError(null)
    setSuccess(null)
    try {
      await signOut()
      setSuccess('Sesión cerrada.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cerrar la sesión.')
    } finally {
      setBusy(false)
    }
  }

  async function copyProfileId() {
    if (!session || !navigator.clipboard) return
    try {
      await navigator.clipboard.writeText(session.user.id)
      setCopyStatus('Identificador copiado.')
    } catch {
      setCopyStatus('Selecciona el identificador para copiarlo manualmente.')
    }
  }

  if (loading) {
    return (
      <StatePanel
        kind="loading"
        title="Cargando perfil"
        description="Revisando tu sesión en AlertaViva…"
      />
    )
  }

  if (!session) {
    return (
      <div className="page">
        <section className="section page-intro">
          <span className="page-intro__icon"><UserRound size={24} aria-hidden="true" /></span>
          <h1 className="section__title">Tu perfil</h1>
          <p className="section__subtitle">
            Inicia sesión o crea una cuenta para reportar, confirmar alertas y ofrecer ayuda.
          </p>
        </section>

        {offline ? (
          <StatePanel
            kind="offline"
            title="Sin conexión"
            description="Necesitas red para autenticarte."
          />
        ) : null}

        <AuthForm onSuccess={setSuccess} offline={offline} />
        <InstallButton />

        {error ? (
          <StatePanel kind="error" title="Error de sesión" description={error} />
        ) : null}
        {success ? (
          <StatePanel kind="success" title="Listo" description={success} />
        ) : null}
      </div>
    )
  }

  return (
    <div className="page">
      <section className="section page-intro">
        <span className="page-intro__icon"><UserRound size={24} aria-hidden="true" /></span>
        <h1 className="section__title">Tu perfil</h1>
        <p className="section__subtitle">Gestiona tu sesión y revisa tu rol comunitario.</p>
      </section>

      <section className="panel" aria-labelledby="profile-summary-title">
        <h2 id="profile-summary-title" className="panel__title">
          {profile?.display_name || 'Cuenta ciudadana'}
        </h2>
        <p className="panel__body">
          Correo: <strong>{session.user.email ?? 'Sin correo'}</strong>
        </p>
        <p className="panel__body">
          Rol: <strong>{profile ? roleLabels[profile.role] : 'No disponible'}</strong>
        </p>
        {profile?.created_at ? (
          <p className="panel__body">
            Alta:{' '}
            {new Intl.DateTimeFormat('es-EC', { dateStyle: 'medium' }).format(
              new Date(profile.created_at),
            )}
          </p>
        ) : null}

        <div className="field">
          <label className="field__label" htmlFor="profile-identifier">Identificador del perfil</label>
          <div className="profile-id-row">
            <input className="input profile-id-input" id="profile-identifier" readOnly value={session.user.id}
              aria-describedby="profile-identifier-hint" onFocus={(event) => event.currentTarget.select()} />
            {navigator.clipboard && (
              <button className="button button--secondary" type="button" onClick={() => void copyProfileId()}>Copiar identificador</button>
            )}
          </div>
          <p className="field__hint" id="profile-identifier-hint">Puedes compartirlo con la administración para gestionar tu rol.</p>
          <div className="field__hint" role="status">{copyStatus}</div>
        </div>

        <div className="button-row">
          {returnAction && <Link className="button button--primary" to={returnAction.to}>{returnAction.label}</Link>}
          {(profile?.role === 'moderator' || profile?.role === 'admin') && (
            <Link className="button button--secondary" to="/gestion">Abrir gestión</Link>
          )}
          <InstallButton />
          <button
            type="button"
            className="button button--danger"
            onClick={() => void handleSignOut()}
            disabled={busy || offline}
          >
            {busy ? 'Cerrando…' : 'Cerrar sesión'}
          </button>
        </div>
      </section>

      {error ? (
        <StatePanel kind="error" title="No se pudo actualizar" description={error} />
      ) : null}
      {success ? (
        <StatePanel kind="success" title="Listo" description={success} />
      ) : null}
    </div>
  )
}
