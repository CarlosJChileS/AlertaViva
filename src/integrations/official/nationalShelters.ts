export const nationalShelterCut = '18 de diciembre de 2026, 16:00'
const situationReport = 'https://www.gestionderiesgos.gob.ec/wp-content/uploads/2026/12/SitRep_No_153_Lluvias_29082026_al_18122026_16h00.pdf'

export const nationalShelterSources = {
  report: `${situationReport}#page=6`,
  continuation: `${situationReport}#page=7`,
  contacts: 'https://www.gestionderiesgos.gob.ec/contactos/',
}

// The six entries already represented in the geolocated aid catalog are kept there.
export const nationalShelterReferences = [
  ['Azuay', 'Cuenca · Molleturo', 'Casa Parroquial del recinto Estero Piedras'],
  ['Bolívar', 'Caluma', 'Coliseo Cerrado de Caluma'],
  ['Bolívar', 'Chimbo · Telimbela', 'Casa Comunal El Valle'],
  ['Bolívar', 'Echeandía', 'Escuela de Educación Básica San José de Camarón'],
  ['Galápagos', 'Santa Cruz · Bellavista', 'Iglesia Divino Niño'],
  ['Galápagos', 'Santa Cruz · Bellavista', 'Las Palmas'],
  ['Galápagos', 'Santa Cruz · Puerto Ayora', 'Unidad Educativa Miguel Ángel Cazares'],
  ['Guayas', 'Balao', 'Unidad Educativa José de la Cuadra'],
  ['Guayas', 'Balzar', 'Albergue Dauvin'],
  ['Guayas', 'Santa Lucía', 'Albergue Municipal Santa Rosa'],
  ['Los Ríos', 'Babahoyo · Camilo Ponce', 'Coliseo de Fútbol Sala Carlos Alvarado'],
  ['Los Ríos', 'Babahoyo · Pimocha', 'Exescuela del recinto San Fernando'],
  ['Los Ríos', 'Babahoyo · Pimocha', 'Sala de catequesis de la iglesia San Juan Bautista'],
  ['Los Ríos', 'Babahoyo · Pimocha', 'UPC Pimocha'],
  ['Los Ríos', 'Mocache', 'Academia Artesanal Honorato Vásquez'],
  ['Los Ríos', 'Mocache', 'Plan Habitacional Tupe'],
  ['Los Ríos', 'Urdaneta · Catarama', 'Centro Pedagógico y Refuerzo Académico'],
  ['Los Ríos', 'Ventanas · Los Ángeles', 'Escuela de Educación Básica Manuelita Sáenz'],
  ['Los Ríos', 'Vinces · Antonio Sotomayor', 'Exsubcentro de Salud de Macul'],
  ['Los Ríos', 'Vinces · Antonio Sotomayor', 'Sede Mortuaria Macul'],
  ['Santa Elena', 'Salinas · Santa Rosa', 'Comité Promejoras Santa Rosa'],
  ['Santo Domingo de los Tsáchilas', 'Santo Domingo', 'Unidad Educativa José Orozco'],
] as const

export const shelterSourceFor = (province: string) =>
  province === 'Santa Elena' || province === 'Santo Domingo de los Tsáchilas'
    ? nationalShelterSources.continuation : nationalShelterSources.report
