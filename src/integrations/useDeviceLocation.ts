import { useState } from 'react'
import type { LatLngTuple } from 'leaflet'

export function useDeviceLocation() {
  const [position, setPosition] = useState<LatLngTuple | null>(null)
  const [locating, setLocating] = useState(false)
  const [locationError, setLocationError] = useState('')

  function locate(onLocated?: () => void) {
    setLocationError('')
    if (!navigator.geolocation) {
      setLocationError('Este navegador no ofrece ubicación. Puedes elegir una provincia.')
      return
    }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      setPosition([coords.latitude, coords.longitude])
      setLocating(false)
      onLocated?.()
    }, error => {
      setLocating(false)
      setLocationError(error.code === 1
        ? 'El navegador no dio permiso para usar tu ubicación. Puedes elegir una provincia.'
        : 'No pudimos obtener tu ubicación. Intenta de nuevo o elige una provincia.')
    }, { timeout: 10_000, maximumAge: 60_000 })
  }

  function removeLocation() {
    setPosition(null)
    setLocationError('')
  }

  return { position, locating, locationError, locate, removeLocation }
}
