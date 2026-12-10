import { useState } from 'react'
import { signIn, signUp } from '@/lib/alertaviva'
import { StatePanel } from '@/components/ui/StatePanel'

type Mode = 'signIn' | 'signUp'

type AuthFormProps = {
  onSuccess?: (message: string) => void
}

export function AuthForm({ onSuccess }: AuthFormProps) {
  const [mode, setMode] = useState<Mode>('signIn')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    setSuccess(null)

    try {
      if (mode === 'signIn') {
        await signIn(email, password)
        const message = 'Sesión iniciada correctamente.'
        if (onSuccess) onSuccess(message)
        else setSuccess(message)
      } else {
        const session = await signUp(email, password)
        if (session) {
          const message = 'Cuenta creada. Ya puedes usar AlertaViva.'
          if (onSuccess) onSuccess(message)
          else setSuccess(message)
        } else {
          setSuccess('Revisa tu correo para confirmar la cuenta antes de continuar.')
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo completar la autenticación.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="stack-lg">
      <div className="button-row" role="tablist" aria-label="Modo de acceso">
        <button
          type="button"
          className={`button ${mode === 'signIn' ? 'button--primary' : 'button--secondary'}`}
          role="tab"
          aria-selected={mode === 'signIn'}
          onClick={() => setMode('signIn')}
        >
          Iniciar sesión
        </button>
        <button
          type="button"
          className={`button ${mode === 'signUp' ? 'button--primary' : 'button--secondary'}`}
          role="tab"
          aria-selected={mode === 'signUp'}
          onClick={() => setMode('signUp')}
        >
          Crear cuenta
        </button>
      </div>

      <form className="form panel" onSubmit={handleSubmit}>
        <div className="field">
          <label className="field__label" htmlFor="auth-email">
            Correo electrónico
          </label>
          <input
            id="auth-email"
            className="input"
            type="email"
            name="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={busy}
          />
        </div>

        <div className="field">
          <label className="field__label" htmlFor="auth-password">
            Contraseña
          </label>
          <input
            id="auth-password"
            className="input"
            type="password"
            name="password"
            autoComplete={mode === 'signIn' ? 'current-password' : 'new-password'}
            required
            minLength={8}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={busy}
          />
          <p className="field__hint">Mínimo 8 caracteres.</p>
        </div>

        <button className="button button--primary" type="submit" disabled={busy}>
          {busy
            ? 'Procesando…'
            : mode === 'signIn'
              ? 'Entrar'
              : 'Registrarme'}
        </button>
      </form>

      {error ? (
        <StatePanel kind="error" title="No se pudo autenticar" description={error} />
      ) : null}
      {success ? (
        <StatePanel kind="success" title="Listo" description={success} />
      ) : null}
    </div>
  )
}
