import boundaries from './provinceBoundaries.json' with { type: 'json' }

const searchText = value => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').trim().toLowerCase()

const coastline = ['Esmeraldas', 'Manabí', 'Santa Elena', 'Guayas', 'El Oro']
const provincesInText = new Map(boundaries.features.map(({ properties: { name } }) => [searchText(name), name]))
const knownPlaces = new Map([
  ['manta', 'Manabí'], ['montecristi', 'Manabí'], ['san vicente', 'Manabí'],
  ['guayaquil', 'Guayas'], ['duran', 'Guayas'], ['quito', 'Pichincha'],
  ['montanita', 'Santa Elena'], ['salinas', 'Santa Elena'],
])
const months = 'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(' ')

function coverage(title, description, coastal) {
  const heading = searchText(title)
  const areas = new Set()
  // Headlines can mention where crews or supplies leave from.
  const scope = heading.replace(/\bdesde\s+[a-z ]+?(?=\s+(?:hacia|hasta|para|a)\b)/g, '')
  for (const [text, province] of [...provincesInText, ...knownPlaces]) {
    if (new RegExp(`\\b${text}\\b`).test(scope)) areas.add(province)
  }
  if (coastal && /\b(?:costa ecuatoriana|costas del litoral)\b/.test(heading)) {
    for (const province of coastline) areas.add(province)
  }
  // Use explicit coverage lists and skip datelines, incidental places and author locations.
  const text = searchText(description)
  for (const match of text.matchAll(/\b(?:provincias? afectadas (?:son|de)|(?:inundaciones|lluvias|alerta|deslizamientos) en las provincias de|intervencion se desarrolla en|especial atencion en)\s+([^.;:]+)/g)) {
    for (const fragment of match[1].split(/\s*[,;]\s*|\s+(?:y|e)\s+/)) {
      const start = [...provincesInText].find(([name]) => fragment === name || fragment.startsWith(`${name} `))
      if (!start) break
      areas.add(start[1])
    }
  }
  return [...areas]
}

function date(day, month, year) {
  const number = months.indexOf(month) + 1
  if (!number || Number(day) < 1 || Number(day) > 31) return null
  const value = `${year}-${String(number).padStart(2, '0')}-${day.padStart(2, '0')}`
  const parsed = new Date(`${value}T00:00:00Z`)
  return Number.isFinite(parsed.valueOf()) && parsed.toISOString().startsWith(value) ? value : null
}

function period(title, description, coastal) {
  const text = searchText(coastal ? title : `${title}. ${description}`)
  const prefix = coastal ? '(?:desde|del)' : '(?:vigencia|vigente|validez)\\s*[:–-]?\\s*(?:desde|del)'
  const match = text.match(new RegExp(`\\b${prefix}\\s+(?:el\\s+)?(\\d{1,2})(?:\\s+de\\s+([a-z]+))?\\s+(?:al|hasta)\\s+(?:el\\s+)?(\\d{1,2})\\s+de\\s+([a-z]+)\\s+(?:de(?:l)?\\s+)?(20\\d{2})\\b`))
  if (!match) return {}
  const [, startDay, startMonth, endDay, endMonth, year] = match
  const startsOn = date(startDay, startMonth ?? endMonth, year)
  const endsOn = date(endDay, endMonth, year)
  return startsOn && endsOn && startsOn <= endsOn ? { startsOn, endsOn } : {}
}

export function bulletinGeography(source, title, description = '') {
  const coastal = source === 'INOCAR'
  const affected = coverage(title, description, coastal)
  const heading = searchText(title)
  const nationwide = !coastal && !affected.length && /alerta|retiro|advertencia/.test(heading) &&
    /\b(?:en todo el pais|a nivel nacional|en las 24 provincias|en todo el territorio nacional)\b/.test(heading)
  return { provinces: affected, nationwide, ...period(title, description, coastal) }
}
