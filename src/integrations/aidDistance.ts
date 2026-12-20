import { latLng, type LatLngTuple } from 'leaflet'

type Coordinates = { latitude?: number | null; longitude?: number | null }
export type DistanceOrder = 'nearest' | 'farthest'

export function distanceFrom(origin: LatLngTuple | null, { latitude, longitude }: Coordinates) {
  if (!origin || typeof latitude !== 'number' || typeof longitude !== 'number' ||
    !Number.isFinite(latitude) || !Number.isFinite(longitude)) return undefined
  return latLng(origin).distanceTo([latitude, longitude]) / 1000
}

export function rankByDistance<T>(
  entries: readonly T[], origin: LatLngTuple | null, coordinates: (entry: T) => Coordinates, order: DistanceOrder = 'nearest',
) {
  return entries.map(entry => ({ entry, distance: distanceFrom(origin, coordinates(entry)) })).sort((left, right) => {
    if (left.distance === undefined) return right.distance === undefined ? 0 : 1
    if (right.distance === undefined) return -1
    return order === 'nearest' ? left.distance - right.distance : right.distance - left.distance
  })
}

const distanceFormat = new Intl.NumberFormat('es-EC', { maximumFractionDigits: 1 })

export function distanceLabel(distance: number) {
  return distance < 0.1 ? 'A menos de 100 m en línea recta' : `A ${distanceFormat.format(distance)} km en línea recta`
}
