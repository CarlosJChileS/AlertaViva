import type { SourceMediaLink } from '@/components/media/SourceMedia'
import type { AidSupply } from './aidConnections'
import { nationalShelterSources } from './nationalShelters'

const nationalReport = 'https://www.gestionderiesgos.gob.ec/wp-content/uploads/2026/12/SitRep_No_153_Lluvias_29082026_al_18122026_16h00.pdf'
const mantaShelterReport = 'https://www.eluniverso.com/comunidad/ecuador/manta-habilita-un-segundo-albergue-para-damnificados-tras-devastadora-jornada-de-inundaciones-nota/'
const donationReport = 'https://www.primicias.ec/sociedad/san-vicente-manabi-centros-acopio-donativos-afectados-damnificados-inundaciones-fenomeno-elnino-138808/'

export const manabiAidSourcesReviewedOn = '2026-12-10'

type ManabiAidPoint = {
  id: string
  kind: 'shelter' | 'donation'
  name: string
  location: string
  province?: string
  latitude: number
  longitude: number
  reportedOn: string
  reviewedOn?: string
  evacuated?: boolean
  closed?: boolean
  detail: string
  acceptedItems?: readonly string[]
  supplies?: readonly AidSupply[]
  recipientCanton?: string
  receptionThrough?: string
  media?: readonly SourceMediaLink[]
  sources: ReadonlyArray<{ label: string; url: string }>
}

export const manabiAidPoints: readonly ManabiAidPoint[] = [
  {
    id: 'manta-stella-maris-jci',
    kind: 'donation',
    name: 'JCI Manta · Stella Maris',
    location: 'Manta · avenida 6 y calle 14, puerta 8',
    latitude: -0.94468,
    longitude: -80.72541,
    reportedOn: '2026-12-20',
    reviewedOn: '2026-12-20',
    recipientCanton: 'manta',
    detail: 'Registro del afiche comunitario de JCI Manta para apoyar a las familias afectadas por El Niño. El afiche identifica la puerta 8 y no indica horario ni fecha de cierre. El marcador ubica el plantel de forma aproximada.',
    acceptedItems: ['Alimentos no perecibles', 'Medicinas', 'Kits de ayuda'],
    supplies: ['food'],
    sources: [
      { label: 'Dirección del plantel · Bachillerato Internacional', url: 'https://www.ibo.org/es/school/003483/' },
      { label: 'Referencia cartográfica del plantel', url: 'https://ecuador.worldplaces.me/view-place/42799941-colegio-stella-maris.html' },
    ],
  },
  {
    id: 'san-vicente-los-perales-acopio',
    kind: 'donation',
    name: 'Acopio reportado · Los Perales',
    location: 'San Vicente · terminal del aeropuerto, avenida Leonidas Vega',
    latitude: -0.60136,
    longitude: -80.4074,
    reportedOn: '2026-12-18',
    reviewedOn: '2026-12-19',
    recipientCanton: 'San Vicente',
    detail: 'Gestión de Riesgos documentó un centro de acopio en el aeropuerto. El marcador señala la terminal como referencia. Confirma el acceso autorizado, la recepción y los insumos antes de trasladarte.',
    sources: [
      { label: 'Gestión de Riesgos · SitRep 153, página 15', url: `${nationalReport}#page=15` },
      { label: 'Ubicación de la terminal · OpenStreetMap/Mapcarta', url: 'https://mapcarta.com/W412823702' },
    ],
  },
  {
    id: 'sucre-puce-bahia-acopio',
    kind: 'donation',
    name: 'Acopio reportado · Campus PUCE Bahía',
    location: 'Sucre · Bahía de Caráquez, vía a Chone km 8,5',
    latitude: -0.65647,
    longitude: -80.40105,
    reportedOn: '2026-12-18',
    reviewedOn: '2026-12-19',
    recipientCanton: 'San Vicente',
    detail: 'El informe de Gestión de Riesgos documentó un centro de acopio en el campus. El marcador señala el campus como referencia. Confirma el acceso, el horario y los insumos que reciben.',
    sources: [
      { label: 'Gestión de Riesgos · SitRep 153, página 15', url: `${nationalReport}#page=15` },
      { label: 'PUCE Manabí · Dirección institucional del campus', url: 'https://pucem.edu.ec/assets/archivos/PUCEM_RIT.pdf#page=1' },
      { label: 'Referencia cartográfica del campus', url: 'https://ecuador.worldplaces.me/es/review/194365531-universidad-catolica-puce-manabi.html' },
    ],
  },
  {
    id: 'manta-replica',
    kind: 'shelter',
    name: 'Unidad Educativa Réplica Manta',
    location: 'Manta · Urbirríos, vía Circunvalación',
    latitude: -0.98137,
    longitude: -80.71950,
    reportedOn: '2026-12-19',
    reviewedOn: '2026-12-19',
    detail: 'Gestión de Riesgos informó la habilitación del alojamiento. El marcador señala el plantel como referencia.',
    media: [{ label: 'Foto y reportaje sobre los albergues de Manta · El Universo', url: mantaShelterReport }],
    sources: [
      { label: 'Declaraciones de Gestión de Riesgos · El Universo', url: mantaShelterReport },
      { label: 'Ubicación del plantel · OpenStreetMap/Mapcarta', url: 'https://mapcarta.com/es/W427131500' },
    ],
  },
  {
    id: 'manta-geriatrico-urbirrios',
    kind: 'shelter',
    name: 'Centro Geriátrico de Urbirríos',
    location: 'Manta · vía Circunvalación, frente al Colegio Réplica',
    latitude: -0.9822202,
    longitude: -80.7198274,
    reportedOn: '2026-12-19',
    reviewedOn: '2026-12-19',
    detail: 'Gestión de Riesgos registró 90 personas alojadas en el corte del 19 de diciembre a las 21:51. El cupo disponible y la recepción de nuevas familias siguen por confirmar. El centro está frente al Colegio Réplica.',
    sources: [
      { label: 'Gestión de Riesgos · SitRep 155', url: nationalShelterSources.continuation },
      { label: 'Estado del albergue · El Universo', url: mantaShelterReport },
      { label: 'Dirección del centro · Municipio de Manta', url: 'https://manta.gob.ec/db/municipio/transparencia/lotaip/2022/mayo-2022/LOTAIP%20MES%20DE%20ABRIL%202022%20DIR.%20DE%20PART.%20CIUDADANA%20literal%20f1.-Formularios%20o%20formatos%20de%20solicitudes.pdf#page=10' },
      { label: 'Referencia del plantel · Escuelas Ecuador', url: 'https://escuelasecuador.com/manabi/manta/unidad-educativa-replica-manta-13H04537' },
    ],
  },
  {
    id: 'manta-casa-mujer',
    kind: 'shelter',
    name: 'Casa de la Mujer',
    location: 'Manta · Los Esteros',
    latitude: -0.97854,
    longitude: -80.68677,
    reportedOn: '2026-12-19',
    reviewedOn: '2026-12-19',
    detail: 'El corte del 19 de diciembre a las 21:51 registró 20 personas alojadas. La recepción de nuevas familias y el cupo disponible siguen por confirmar.',
    sources: [
      { label: 'Gestión de Riesgos · SitRep 155', url: nationalShelterSources.continuation },
      { label: 'Referencia de ubicación · El Mercurio de Manta', url: 'https://mercuriomanta.com/lugar/casa-de-la-mujer-manta' },
    ],
  },
  {
    id: 'san-vicente-market',
    kind: 'shelter',
    name: 'Mercado Municipal de San Vicente',
    location: 'San Vicente',
    latitude: -0.5911,
    longitude: -80.4094,
    reportedOn: '2026-12-19',
    reviewedOn: '2026-12-19',
    closed: true,
    detail: 'Gestión de Riesgos registró el cierre de este alojamiento el 19 de diciembre. El informe anterior documentó una evacuación. La reapertura como refugio sigue por confirmar.',
    media: [{ label: 'Foto del Mercado Municipal · El Universo, Francisco Verni Peralta', url: 'https://www.eluniverso.com/comunidad/ecuador/mas-de-690-personas-permanecen-en-alojamientos-temporales-de-guayas-y-manabi-por-las-lluvias-nota/' }],
    sources: [
      { label: 'Gestión de Riesgos · cierre en el SitRep 155', url: nationalShelterSources.closures },
      { label: 'Declaraciones de Gestión de Riesgos sobre la evacuación · RTS', url: 'https://www.rts.com.ec/noticia/san-vicente-de-manabi-es-declarado-zona-de-desastre-tras-tres-emergencias-en-menos-de-un-mes/' },
      { label: 'SNGR · registro de alojamientos al corte de las 16:00', url: `${nationalReport}#page=7` },
      { label: 'Prefectura de Manabí', url: 'https://www.manabi.gob.ec/index.php/coe-provincial-activa-respuesta-interinstitucional-ante-la-emergencia-en-san-vicente/' },
      { label: 'Ubicación del mercado · CoST Ecuador', url: 'https://costecuador.org/project-single/125501/OCDS' },
    ],
  },
  {
    id: 'puce-bahia',
    kind: 'shelter',
    name: 'PUCE, campus Bahía de Caráquez',
    location: 'Sucre · km 8 de la vía a Tosagua',
    latitude: -0.65583,
    longitude: -80.39528,
    reportedOn: '2026-12-19',
    reviewedOn: '2026-12-19',
    detail: 'El corte de Gestión de Riesgos del 19 de diciembre a las 21:51 registró 136 personas alojadas. Confirma el ingreso y el cupo para nuevas familias.',
    media: [{ label: 'Foto del albergue habilitado · SNGR vía Metro Ecuador', url: 'https://www.metroecuador.com.ec/noticias/2026/12/09/habilitan-segundo-albergue-para-120-familias-afectadas-por-las-inundaciones-en-san-vicente/' }],
    sources: [
      { label: 'Gestión de Riesgos · SitRep 155', url: nationalShelterSources.continuation },
      { label: 'Traslado anunciado hacia Bahía · El Universo', url: 'https://www.eluniverso.com/comunidad/ecuador/vicepresidenta-anuncia-evacuacion-preventiva-de-120-familias-de-san-vicente-hacia-albergue-en-bahia-de-caraquez-nota/' },
      { label: 'SNGR · habilitación previa del albergue PUCE', url: `${nationalReport}#page=15` },
      { label: 'El Universo · habilitación del albergue', url: 'https://www.eluniverso.com/comunidad/ecuador/san-vicente-habilitan-albergue-para-120-familias-afectadas-nota/' },
      { label: 'Dirección del campus · PUCE', url: 'https://www.puce.edu.ec/intranet/documentos/Guia-Telefonica-PUCE.pdf#page=39' },
      { label: 'Referencia geográfica del campus · EPN', url: 'https://bibdigital.epn.edu.ec/bitstream/15000/6704/1/CD-5098.pdf#page=55' },
    ],
  },
  {
    id: 'montecristi-catequesis',
    kind: 'shelter',
    name: 'Sala de Catequesis de la Santísima Trinidad',
    location: 'Montecristi · Leónidas Proaño',
    latitude: -0.99923,
    longitude: -80.69668,
    reportedOn: '2026-12-18',
    reviewedOn: '2026-12-19',
    detail: 'La SNGR registró familias alojadas al corte de las 16:00. El marcador señala la iglesia asociada como referencia para la sala.',
    media: [{ label: 'Reportaje sobre las familias alojadas en Montecristi · El Universo', url: 'https://www.eluniverso.com/comunidad/ecuador/isabel-garcia-vota-desde-un-albergue-en-montecristi-nota/' }],
    sources: [
      { label: 'SNGR · alojamientos y refugios temporales', url: `${nationalReport}#page=7` },
      { label: 'Ubicación de la iglesia · OpenStreetMap', url: 'https://www.openstreetmap.org/node/8665935771' },
    ],
  },
  {
    id: 'vinces-rafael-sotomayor',
    kind: 'shelter',
    name: 'Unidad Educativa Rafael Sotomayor Gallardo',
    province: 'Los Ríos',
    location: 'Vinces · recinto Macul, parroquia Antonio Sotomayor',
    latitude: -1.60694,
    longitude: -79.86432,
    reportedOn: '2026-12-18',
    reviewedOn: '2026-12-19',
    detail: 'Gestión de Riesgos registró familias alojadas al corte del 18 de diciembre a las 16:00. El marcador señala el plantel como referencia.',
    sources: [
      { label: 'SNGR · registro nacional de alojamientos', url: `${nationalReport}#page=7` },
      { label: 'Ubicación del plantel · OpenStreetMap/Mapcarta', url: 'https://mapcarta.com/N14143629271' },
    ],
  },
  {
    id: 'puyango-coliseo-alamor',
    kind: 'shelter',
    name: 'Coliseo de Alamor',
    province: 'Loja',
    location: 'Puyango · Alamor, avenida José Gabriel Caiza',
    latitude: -4.01732,
    longitude: -80.02289,
    reportedOn: '2026-12-18',
    reviewedOn: '2026-12-19',
    detail: 'Gestión de Riesgos registró familias alojadas al corte del 18 de diciembre a las 16:00. El marcador señala el coliseo municipal como referencia.',
    sources: [
      { label: 'SNGR · registro nacional de alojamientos', url: `${nationalReport}#page=6` },
      { label: 'Ubicación del coliseo · OpenStreetMap/Mapcarta', url: 'https://mapcarta.com/es/W1241211129' },
    ],
  },
  {
    id: 'manta-esteros-acopio-ministerio',
    kind: 'donation',
    name: 'Espacio Integral Familiar · acopio del Ministerio',
    location: 'Manta · Los Esteros, barrio San Agustín y calle Oliva Miranda',
    latitude: -0.96529,
    longitude: -80.69942,
    reportedOn: '2026-12-16',
    reviewedOn: '2026-12-19',
    detail: 'El Ministerio incluyó este punto en la campaña de donaciones para familias afectadas por El Niño. Horario publicado de lunes a viernes, de 08:00 a 16:45.',
    acceptedItems: ['Agua', 'Alimentos no perecibles', 'Enseres para el hogar', 'Artículos de aseo', 'Pañales'],
    supplies: ['water', 'food', 'hygiene', 'diapers'],
    recipientCanton: 'manta',
    sources: [
      { label: 'Ministerio de Desarrollo Humano · convocatoria y donaciones', url: 'https://www.desarrollohumano.gob.ec/el-gobierno-nacional-habilita-53-centros-de-acopio-para-apoyar-a-las-familias-y-prevenir-la-mendicidad-y-el-trabajo-infantil/' },
      { label: 'Listado oficial · dirección y horario en Manta', url: 'https://www.desarrollohumano.gob.ec/wp-content/uploads/2026/11/Puntos_de_Donacion_2026_CORREGIDO_FINAL-1.pdf#page=5' },
    ],
  },
  {
    id: 'prefectura-portoviejo',
    kind: 'donation',
    name: 'Centro de acopio de la Prefectura de Manabí',
    location: 'Portoviejo · planta baja del edificio Nilton Díaz',
    latitude: -1.05216,
    longitude: -80.45613,
    reportedOn: '2026-12-08',
    detail: 'La Prefectura publicó la recepción de donaciones para familias afectadas. La convocatoria consultada no especifica fecha de cierre.',
    acceptedItems: ['Agua para consumo humano', 'Alimentos no perecibles, enlatados y arroz', 'Ropa limpia y en buen estado'],
    supplies: ['water', 'food', 'clothing'],
    recipientCanton: 'san vicente',
    media: [{ label: 'Convocatoria de la Prefectura · Instagram', url: 'https://www.instagram.com/p/Dgk6kbpt9UR/', preview: 'post' }],
    sources: [
      { label: 'Publicación de la Prefectura · Instagram', url: 'https://www.instagram.com/p/Dgk6kbpt9UR/' },
      { label: 'Primicias · centros de acopio', url: donationReport },
    ],
  },
  {
    id: 'camara-comercio-manta',
    kind: 'donation',
    name: 'Cámara de Comercio de Manta',
    location: 'Manta · avenida 2 entre calles 10 y 11, frente al Parque Central',
    latitude: -0.94711,
    longitude: -80.72238,
    reportedOn: '2026-12-08',
    detail: 'Campaña de donación anunciada del 7 al 11 de diciembre de 2026, de 08:30 a 17:00.',
    receptionThrough: '2026-12-11',
    acceptedItems: ['Agua', 'Alimentos no perecibles', 'Ropa en buen estado', 'Artículos de primera necesidad'],
    supplies: ['water', 'food', 'clothing'],
    recipientCanton: 'san vicente',
    media: [{ label: 'Convocatoria de la Cámara de Comercio · Instagram', url: 'https://www.instagram.com/p/DglJl5QxCdg/', preview: 'post' }],
    sources: [
      { label: 'Convocatoria de la Cámara de Comercio · Instagram', url: 'https://www.instagram.com/p/DglJl5QxCdg/' },
      { label: 'Primicias · calendario de la campaña', url: donationReport },
      { label: 'Ubicación de la cámara · OpenStreetMap', url: 'https://www.openstreetmap.org/node/12107076079' },
    ],
  },
  {
    id: 'social-project-frigo-romero',
    kind: 'donation',
    name: 'The Social Project · Frigo Romero',
    location: 'Portoviejo · frente al ECU 911, vía a Santa Ana',
    latitude: -1.071348,
    longitude: -80.446119,
    reportedOn: '2026-12-08',
    detail: 'Punto publicado para la campaña de ayuda a San Vicente. La organización anunció la recepción de colchones. Confirma la aceptación y el horario antes de llevar donaciones voluminosas.',
    acceptedItems: ['Colchones', 'Agua y alimentos no perecibles', 'Insumos de limpieza e higiene', 'Ropa en buen estado', 'Alimento para mascotas'],
    supplies: ['mattresses', 'water', 'food', 'hygiene', 'clothing', 'animal_aid'],
    recipientCanton: 'san vicente',
    media: [{ label: 'Reportaje sobre la campaña de The Social Project · Expedientes', url: 'https://expedientes.ec/ciudadanos-familias-y-negocios-de-guayaquil-impulsan-colectas-para-los-damnificados-por-las-inundaciones-en-san-vicente/' }],
    sources: [
      { label: 'Primicias · convocatoria y puntos de The Social Project', url: donationReport },
      { label: 'Ubicación de Frigo Romero · Yandex Maps', url: 'https://yandex.com/maps/org/203838242107/' },
    ],
  },
  {
    id: 'cce-portoviejo-sucre',
    kind: 'donation',
    name: 'Casa de la Cultura · sede de la calle Sucre',
    location: 'Portoviejo · Sucre y García Moreno',
    latitude: -1.05975,
    longitude: -80.45429,
    reportedOn: '2026-12-08',
    detail: 'Punto de acopio anunciado por el núcleo de Manabí para las familias y los animales afectados por las lluvias.',
    acceptedItems: ['Agua embotellada y alimentos no perecibles', 'Artículos de higiene personal y pañales', 'Ropa y cobijas en buen estado', 'Productos de limpieza', 'Alimentos para animales'],
    supplies: ['water', 'food', 'diapers', 'hygiene', 'clothing', 'animal_aid'],
    media: [{ label: 'Convocatoria de la Casa de la Cultura · Instagram', url: 'https://www.instagram.com/p/DgnaNSCIHVP/', preview: 'post' }],
    sources: [
      { label: 'Convocatoria de la Casa de la Cultura · Instagram', url: 'https://www.instagram.com/p/DgnaNSCIHVP/' },
      { label: 'Primicias · centros de acopio', url: donationReport },
      { label: 'Referencia de ubicación de la sede', url: 'https://ecuador.worldplaces.me/es/places-in-portoviejo/54332181-casa-de-la-cultura-de-manabi.html' },
    ],
  },
  {
    id: 'eloy-alfaro-bahia-acopio',
    kind: 'donation',
    name: 'Unidad Educativa Eloy Alfaro',
    location: 'Sucre · Bahía de Caráquez, Salinas y Marañón',
    latitude: -0.599528,
    longitude: -80.425918,
    reportedOn: '2026-12-08',
    detail: 'Primicias registró un punto de acopio del Ministerio de Educación en el plantel. El anuncio consultado no especifica la lista de insumos ni el horario de recepción.',
    media: [{ label: 'Anuncio del Ministerio de Educación · X', url: 'https://x.com/Educacion_Ec/status/2129384996297232521' }],
    sources: [
      { label: 'Primicias · centro de acopio del Ministerio de Educación', url: donationReport },
      { label: 'Ubicación del plantel · Escuelas Ecuador', url: 'https://mail.escuelasecuador.com/manabi/sucre/eloy-alfaro-13H03404' },
    ],
  },
] as const
