import { useSyncExternalStore } from 'react'
import type { LatLngTuple } from 'leaflet'

type LocationSnapshot = {
  position: LatLngTuple | null
  locating: boolean
  locationError: string
}

let snapshot: LocationSnapshot = { position: null, locating: false, locationError: '' }
let request = 0
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

function getSnapshot() {
  return snapshot
}

function changeLocation(update: Partial<LocationSnapshot>) {
  snapshot = { ...snapshot, ...update }
  listeners.forEach(listener => listener())
}

function locate(onLocated?: () => void) {
  if (snapshot.locating) return
  if (!navigator.geolocation) {
    changeLocation({ locationError: 'Este navegador no ofrece ubicación. Puedes elegir una provincia.' })
    return
  }
  const current = ++request
  changeLocation({ locating: true, locationError: '' })
  navigator.geolocation.getCurrentPosition(({ coords }) => {
    if (current !== request) return
    changeLocation({ position: [coords.latitude, coords.longitude], locating: false })
    onLocated?.()
  }, error => {
    if (current !== request) return
    changeLocation({
      locating: false,
      locationError: error.code === 1
        ? 'El navegador no dio permiso para usar tu ubicación. Puedes elegir una provincia.'
        : 'No pudimos obtener tu ubicación. Intenta de nuevo o elige una provincia.',
    })
  }, { timeout: 10_000, maximumAge: 60_000 })
}

function removeLocation() {
  ++request
  changeLocation({ position: null, locating: false, locationError: '' })
}

export function useDeviceLocation() {
  return { ...useSyncExternalStore(subscribe, getSnapshot), locate, removeLocation }
}
