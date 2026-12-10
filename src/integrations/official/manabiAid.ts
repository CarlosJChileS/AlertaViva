const nationalReport = 'https://www.gestionderiesgos.gob.ec/wp-content/uploads/2026/12/SitRep_No_135_Lluvias_29082026_al_09122026_17h00-rv.pdf'
const donationReport = 'https://www.primicias.ec/sociedad/san-vicente-manabi-centros-acopio-donativos-afectados-damnificados-inundaciones-fenomeno-elnino-138808/'

type ManabiAidPoint = {
  id: string
  kind: 'shelter' | 'donation'
  name: string
  location: string
  latitude: number
  longitude: number
  reportedOn: string
  detail: string
  acceptedItems?: readonly string[]
  sources: ReadonlyArray<{ label: string; url: string }>
}

export const manabiAidPoints: readonly ManabiAidPoint[] = [
  {
    id: 'san-vicente-market',
    kind: 'shelter',
    name: 'Mercado Municipal de San Vicente',
    location: 'San Vicente',
    latitude: -0.5911,
    longitude: -80.4094,
    reportedOn: '2026-12-09',
    detail: 'La SNGR informó que el mercado funcionaba como alojamiento temporal. La Prefectura también reportó atención médica, social y humanitaria en el recinto. El punto es una referencia aproximada, no una entrada verificada.',
    sources: [
      { label: 'Informe de situación de la SNGR', url: nationalReport },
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
    reportedOn: '2026-12-09',
    detail: 'Se informó la habilitación de alojamiento temporal para familias afectadas en San Vicente. El marcador es una referencia aproximada del campus.',
    sources: [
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
    reportedOn: '2026-12-09',
    detail: 'La SNGR registró el alojamiento temporal. El marcador señala la iglesia asociada como referencia para la sala.',
    sources: [
      { label: 'Informe de situación de la SNGR', url: nationalReport },
      { label: 'Ubicación de la iglesia · OpenStreetMap', url: 'https://www.openstreetmap.org/node/8665935771' },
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
    acceptedItems: ['Agua', 'Alimentos no perecibles', 'Ropa en buen estado', 'Artículos de primera necesidad'],
    sources: [
      { label: 'Convocatoria de la Cámara de Comercio · Instagram', url: 'https://www.instagram.com/p/DglJl5QxCdg/' },
      { label: 'Primicias · calendario de la campaña', url: donationReport },
      { label: 'Ubicación de la cámara · OpenStreetMap', url: 'https://www.openstreetmap.org/node/12107076079' },
    ],
  },
] as const
