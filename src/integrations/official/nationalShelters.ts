export const nationalShelterCut = '19 de diciembre de 2026, 21:51'
const situationReport = 'https://www.gestionderiesgos.gob.ec/wp-content/uploads/2026/12/SitRep_No_155_Lluvias_29082026_al_19-12-2026_21-h51.pdf'

export const nationalShelterSources = {
  report: `${situationReport}#page=6`,
  continuation: `${situationReport}#page=7`,
  closures: `${situationReport}#page=7`,
  contacts: 'https://www.gestionderiesgos.gob.ec/contactos/',
}

// The six entries already represented in the geolocated aid catalog are kept there.
export const nationalShelterReferences = [
  ['Azuay', 'Cuenca · Molleturo', 'Casa Parroquial del recinto Estero Piedras'],
  ['Bolívar', 'Caluma', 'Coliseo Cerrado de Caluma'],
  ['Bolívar', 'Chimbo · Telimbela', 'Casa Comunal El Valle'],
  ['Bolívar', 'Echeandía', 'Escuela de Educación Básica San José de Camarón'],
  ['Esmeraldas', 'Muisne · San Gregorio', 'Casa de Acogida de Boca del Sucio'],
  ['Galápagos', 'Santa Cruz · Bellavista', 'Iglesia Divino Niño'],
  ['Galápagos', 'Santa Cruz · Bellavista', 'Las Palmas'],
  ['Galápagos', 'Santa Cruz · Puerto Ayora', 'Unidad Educativa Miguel Ángel Cazares'],
  ['Guayas', 'Balao', 'Unidad Educativa José de la Cuadra'],
  ['Guayas', 'Balzar', 'Albergue Dauvin'],
  ['Guayas', 'Milagro', 'Unidad Educativa 17 de Septiembre'],
  ['Guayas', 'Santa Lucía', 'Albergue Municipal Santa Rosa'],
  ['Los Ríos', 'Babahoyo · Camilo Ponce', 'Coliseo de Fútbol Sala Carlos Alvarado'],
  ['Los Ríos', 'Babahoyo · Pimocha', 'Exescuela del recinto San Fernando'],
  ['Los Ríos', 'Babahoyo · Pimocha', 'Sala de catequesis de la iglesia San Juan Bautista'],
  ['Los Ríos', 'Babahoyo · Pimocha', 'UPC Pimocha'],
  ['Los Ríos', 'Mocache', 'Academia Artesanal Honorato Vásquez'],
  ['Los Ríos', 'Mocache', 'Plan Habitacional Tupe'],
  ['Los Ríos', 'Montalvo', 'Escuela La Inmaculada'],
  ['Los Ríos', 'Urdaneta · Catarama', 'Centro Pedagógico y Refuerzo Académico'],
  ['Los Ríos', 'Ventanas · Los Ángeles', 'Escuela de Educación Básica Manuelita Sáenz'],
  ['Los Ríos', 'Vinces · Antonio Sotomayor', 'Escuela Víctor Mercante'],
  ['Los Ríos', 'Vinces · Antonio Sotomayor', 'Sede Mortuaria Macul'],
  ['Manabí', 'Sucre · Bahía de Caráquez', 'Unión Sindical de Artesanos'],
  ['Santa Elena', 'Salinas', 'Unidad Educativa Dolores Quedall'],
  ['Santo Domingo de los Tsáchilas', 'Santo Domingo', 'Unidad Educativa José Orozco'],
] as const

export const shelterSourceFor = (name: string) =>
  nationalShelterReferences.slice(0, 10).some(([, , shelter]) => shelter === name)
    ? nationalShelterSources.report : nationalShelterSources.continuation

export const documentedShelterClosures = [
  ['Los Ríos', 'Montalvo', 'Ex Unidad Educativa 6 de Octubre', '2026-12-19'],
  ['Los Ríos', 'Vinces · Macul', 'Exsubcentro de Salud de Macul', '2026-12-17'],
] as const
