import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { Link } from 'react-router-dom'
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
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [offline, setOffline] = useState(!navigator.onLine)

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

    async function hydrate(next: Session | null) {
      setLoading(true)
      setError(null)
      setSession(next)
      if (!next?.user) {
        if (!cancelled) {
          setProfile(null)
          setLoading(false)
        }
        return
      }

      try {
        const data = await getProfile(next.user.id)
        if (!cancelled) setProfile(data)
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'No se pudo cargar el perfil.')
          setProfile(null)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void getSession()
      .then((current) => hydrate(current))
      .catch((err) => {
        if (!cancelled) {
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
        <section className="section">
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

        <AuthForm onSuccess={setSuccess} />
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
      <section className="section">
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
          Rol: <strong>{profile ? roleLabels[profile.role] : 'Ciudadanía'}</strong>
        </p>
        {profile?.created_at ? (
          <p className="panel__body">
            Alta:{' '}
            {new Intl.DateTimeFormat('es-EC', { dateStyle: 'medium' }).format(
              new Date(profile.created_at),
            )}
          </p>
        ) : null}

        <div className="button-row">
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
