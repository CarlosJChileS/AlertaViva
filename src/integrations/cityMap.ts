import { provinces, searchText, type Province } from './ecuador'

type LocatedPlace = { name: string; province: string; latitude: number; longitude: number }

export type MapCity = {
  key: string
  name: string
  province: Province['name']
  bounds: [[number, number], [number, number]]
}

const initialPlaces: LocatedPlace[] = provinces.map(({ city, name, latitude, longitude }) =>
  ({ name: city, province: name, latitude, longitude }))

function cityNames(label: string) {
  return label.split('·', 1)[0].split(/[–—]/).map(name => name.trim()).filter(Boolean)
}

function cityKey(name: string, province: string) {
  return `${searchText(province)}/${searchText(name)}`
}

export function belongsToMapCity(city: MapCity, label: string, province: string) {
  return cityNames(label).some(name => cityKey(name, province) === city.key)
}

export function buildMapCities(places: LocatedPlace[]): MapCity[] {
  const cities = new Map<string, MapCity>()
  for (const place of [...initialPlaces, ...places]) {
    if (!Number.isFinite(place.latitude) || !Number.isFinite(place.longitude)) continue
    const province = provinces.find(({ name }) => searchText(name) === searchText(place.province))?.name
    if (!province) continue
    for (const name of cityNames(place.name)) {
      const key = cityKey(name, province)
      if (cities.has(key)) continue
      const { latitude, longitude } = place
      const bounds: MapCity['bounds'] = key === 'manabi/manta'
        ? [[-1.006, -80.777], [-0.931, -80.675]]
        : [[latitude - .04, longitude - .045], [latitude + .04, longitude + .045]]
      cities.set(key, { key, name, province, bounds })
    }
  }
  return [...cities.values()].sort((left, right) => left.name.localeCompare(right.name, 'es') || left.province.localeCompare(right.province, 'es'))
}
