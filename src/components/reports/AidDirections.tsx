import { Navigation } from 'lucide-react'

export function AidDirections({ latitude, longitude, name }: { latitude: number; longitude: number; name: string }) {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null
  const destination = encodeURIComponent(`${latitude},${longitude}`)

  return <div className="stack">
    <div className="button-row" role="group" aria-label={`Cómo llegar a ${name}`}>
      <a className="button button--secondary" href={`https://www.google.com/maps/dir/?api=1&destination=${destination}`} target="_blank" rel="noreferrer">
        <Navigation size={15} aria-hidden="true" /> Google Maps
      </a>
      <a className="button button--secondary" href={`https://maps.apple.com/?daddr=${destination}`} target="_blank" rel="noreferrer">
        <Navigation size={15} aria-hidden="true" /> Apple Maps
      </a>
    </div>
    <p className="field__hint">Confirma la dirección, la atención y el acceso antes de salir.</p>
  </div>
}
