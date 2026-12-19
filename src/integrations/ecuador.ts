// INEC DPA province names. Coordinates are approximate reference cities.
export const provinces = [
  { name: 'Azuay', city: 'Cuenca', latitude: -2.90, longitude: -79.00 },
  { name: 'Bolívar', city: 'Guaranda', latitude: -1.59, longitude: -79.00 },
  { name: 'Cañar', city: 'Azogues', latitude: -2.74, longitude: -78.85 },
  { name: 'Carchi', city: 'Tulcán', latitude: 0.81, longitude: -77.72 },
  { name: 'Chimborazo', city: 'Riobamba', latitude: -1.67, longitude: -78.65 },
  { name: 'Cotopaxi', city: 'Latacunga', latitude: -0.93, longitude: -78.62 },
  { name: 'El Oro', city: 'Machala', latitude: -3.26, longitude: -79.96 },
  { name: 'Esmeraldas', city: 'Esmeraldas', latitude: 0.96, longitude: -79.65 },
  { name: 'Galápagos', city: 'Puerto Baquerizo Moreno', latitude: -0.90, longitude: -89.61 },
  { name: 'Guayas', city: 'Guayaquil', latitude: -2.20, longitude: -79.89 },
  { name: 'Imbabura', city: 'Ibarra', latitude: 0.35, longitude: -78.12 },
  { name: 'Loja', city: 'Loja', latitude: -3.99, longitude: -79.20 },
  { name: 'Los Ríos', city: 'Babahoyo', latitude: -1.80, longitude: -79.53 },
  { name: 'Manabí', city: 'Manta', latitude: -0.95, longitude: -80.73 },
  { name: 'Morona Santiago', city: 'Macas', latitude: -2.31, longitude: -78.12 },
  { name: 'Napo', city: 'Tena', latitude: -0.99, longitude: -77.81 },
  { name: 'Orellana', city: 'Puerto Francisco de Orellana', latitude: -0.47, longitude: -76.99 },
  { name: 'Pastaza', city: 'Puyo', latitude: -1.48, longitude: -78.00 },
  { name: 'Pichincha', city: 'Quito', latitude: -0.22, longitude: -78.51 },
  { name: 'Santa Elena', city: 'Santa Elena', latitude: -2.23, longitude: -80.86 },
  { name: 'Santo Domingo de los Tsáchilas', city: 'Santo Domingo', latitude: -0.25, longitude: -79.17 },
  { name: 'Sucumbíos', city: 'Nueva Loja', latitude: 0.09, longitude: -76.88 },
  { name: 'Tungurahua', city: 'Ambato', latitude: -1.25, longitude: -78.62 },
  { name: 'Zamora Chinchipe', city: 'Zamora', latitude: -4.07, longitude: -78.96 },
] as const

export type Province = typeof provinces[number]
export const searchText = (value: string) =>
  value.normalize('NFD').replace(/\p{Diacritic}/gu, '').trim().toLowerCase()

export const mainlandBounds = { south: -5.1, north: 1.7, west: -81.3, east: -75.0 }
export const islandBounds = { south: -1.6, north: 1.9, west: -92.1, east: -88.8 }
