type StateKind = 'loading' | 'error' | 'empty' | 'offline' | 'success'

type StatePanelProps = {
  kind: StateKind
  title: string
  description?: string
  action?: React.ReactNode
  className?: string
}

const titlesFallback: Record<StateKind, string> = {
  loading: 'Cargando',
  error: 'Algo salió mal',
  empty: 'Sin resultados',
  offline: 'Sin conexión',
  success: 'Listo',
}

export function StatePanel({
  kind,
  title = titlesFallback[kind],
  description,
  action,
  className = '',
}: StatePanelProps) {
  const role = kind === 'error' || kind === 'offline' ? 'alert' : 'status'
  const live = kind === 'error' || kind === 'offline' ? 'assertive' : 'polite'

  return (
    <div
      className={`panel panel--status ${className}`.trim()}
      data-tone={kind}
      role={role}
      aria-live={live}
    >
      <h2 className="panel__title">{title}</h2>
      {description ? <p className="panel__body">{description}</p> : null}
      {action}
    </div>
  )
}
