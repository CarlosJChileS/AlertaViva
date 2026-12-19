import { Navigation } from 'lucide-react'

type Destination = { latitude: number; longitude: number } | { address: string }

export function AidDirections({ name, ...place }: Destination & { name: string }) {
  const location = 'address' in place ? place.address.trim()
    : Number.isFinite(place.latitude) && Number.isFinite(place.longitude) ? `${place.latitude},${place.longitude}` : ''
  if (!location) return null
  const destination = encodeURIComponent(location)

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
