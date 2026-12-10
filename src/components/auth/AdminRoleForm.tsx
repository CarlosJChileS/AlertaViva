import { useState, type FormEvent } from 'react'
import { setProfileRole, type Profile } from '@/lib/alertaviva'

const roleLabels: Record<Profile['role'], string> = {
  citizen: 'Ciudadanía',
  moderator: 'Moderación',
  admin: 'Administración',
}

export function AdminRoleForm({ currentUserId, offline }: { currentUserId: string; offline: boolean }) {
  const [profileId, setProfileId] = useState('')
  const [role, setRole] = useState<Profile['role']>('citizen')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving || !navigator.onLine) return
    setMessage('')
    setError('')
    const id = profileId.trim()
    if (!/^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(id)) {
      setError('Ingresa un identificador de perfil válido.')
      return
    }
    if (id.toLowerCase() === currentUserId) {
      setError('Otra cuenta administradora debe modificar tu rol.')
      return
    }
    setSaving(true)
    try {
      const profile = await setProfileRole(id, role)
      setMessage(`Rol actualizado a ${roleLabels[profile.role]}.`)
      setProfileId('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo actualizar el rol.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="form panel" aria-labelledby="role-management-title" onSubmit={save}>
      <h2 className="panel__title" id="role-management-title">Administrar roles</h2>
      <div className="map-filters">
        <label className="field">
          <span className="field__label">Identificador del perfil</span>
          <input className="input" required value={profileId} onChange={(event) => setProfileId(event.target.value)}
            autoComplete="off" spellCheck={false} disabled={offline || saving} />
        </label>
        <label className="field">
          <span className="field__label">Nuevo rol</span>
          <select className="select" value={role} onChange={(event) => setRole(event.target.value as Profile['role'])}
            disabled={offline || saving}>
            {(Object.keys(roleLabels) as Profile['role'][]).map((value) => (
              <option key={value} value={value}>{roleLabels[value]}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="button-row">
        <button type="submit" className="button button--secondary" disabled={offline || saving}>
          {saving ? 'Guardando…' : 'Actualizar rol'}
        </button>
      </div>
      {error && <p className="inline-error" role="alert">{error}</p>}
      {message && <p className="field__hint" role="status">{message}</p>}
    </form>
  )
}
