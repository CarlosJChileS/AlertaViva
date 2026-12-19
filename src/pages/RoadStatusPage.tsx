import { Link } from 'react-router-dom'
import './public-guides.css'

const ecu911 = 'https://www.ecu911.gob.ec/consulta-de-vias/'
const ecuavisa = 'https://www.ecuavisa.com/ecuador/lluvias-en-manta-desbordan-dos-rios-y-abren-un-socavon-en-barbasquillo-20261218-0020.html'
const riskReport = 'https://www.gestionderiesgos.gob.ec/wp-content/uploads/2026/12/SitRep_No_153_Lluvias_29082026_al_18122026_16h00.pdf#page=14'
const nationalReport = 'https://www.metroecuador.com.ec/noticias/2026/12/19/estado-de-las-vias-en-ecuador-este-19-de-diciembre-cierres-y-restricciones-por-las-lluvias-asociadas-a-el-nino/'

const roads = [
  { name: 'Av. de la Cultura', status: 'Cierre indicado', detail: 'El aviso indica calzada inundada tras el desborde del río Burro. Ecuavisa documentó tierra sobre la avenida el 18 de diciembre.', source: ecuavisa, confidence: 'Afectación de la avenida corroborada' },
  { name: 'Av. 4 de Noviembre y calle 102', status: 'Control de tránsito indicado', detail: 'El aviso menciona arena, restos vegetales y presencia policial. Gestión de Riesgos documentó inundaciones en el sector 4 de Noviembre el 18 de diciembre.', source: riskReport, confidence: 'Afectación del sector corroborada' },
  { name: 'Av. Interbarrial · puente del río Burro', status: 'Control de tránsito indicado', detail: 'El aviso describe inundación y presencia policial para descongestionar el tránsito.' },
  { name: 'Av. Circunvalación · sector Minotauro', status: 'Limpieza indicada', detail: 'El aviso describe tierra en la calzada y maquinaria de limpieza.' },
  { name: 'E15 · Piedra Larga–San Mateo', status: 'Cierre reportado', detail: 'El Ministerio documentó el cierre por deslizamiento el 18 de diciembre e indicó Manta–Colisa como alternativa en ese corte. Confirma su disponibilidad actual con ECU 911.', source: 'https://www.mit.gob.ec/gobierno-nacional-despliega-acciones-en-territorio-ante-las-emergencias-por-las-lluvias/', confidence: 'Cierre del 18 de diciembre corroborado por el Ministerio', incident: 'manta-piedra-larga-deslizamiento-2026-12-18' },
  { name: 'Puente a desnivel · EPAM', status: 'Cierre indicado', detail: 'El aviso señala un cierre por condiciones de riesgo para la circulación.' },
  { name: 'Av. Circunvalación · ingreso a San Juan', status: 'Cierre indicado', detail: 'El aviso atribuye el cierre a un deslizamiento.' },
  { name: 'Av. 4 de Noviembre · sector Gran Akí', status: 'Posible socavón descartado en el aviso', detail: 'Según el aviso, la inspección descartó el socavón. La condición de circulación requiere consulta actualizada.' },
  { name: 'Vía Barbasquillo', status: 'Cierre reportado', detail: 'El 18 de diciembre, El Telégrafo documentó un bloqueo por un socavón.', source: 'https://www.eltelegrafo.com.ec/noticias/fenomeno-el-ninio-2026/242/lluvias-manta-desbordamiento-rio-burro-socavon-barbasquillo', confidence: 'Bloqueo corroborado en el reporte del 18 de diciembre', incident: 'manta-barbasquillo-socavon-2026-12-18' },
]

export function RoadStatusPage() {
  return (
    <div className="public-guide">
      <header className="public-guide__hero">
        <h1>Estado de las vías</h1>
        <p>Consulta cierres, restricciones y rutas alternas en Ecuador antes de salir.</p>
        <div className="public-guide__links">
          <a className="button button--primary" href={ecu911} target="_blank" rel="noreferrer">Consultar vías en ECU 911</a>
          <Link className="button button--secondary" to="/mapa">Ver mapa de alertas</Link>
        </div>
      </header>
      <section aria-labelledby="national-roads">
        <h2 id="national-roads">Reporte nacional</h2>
        <p>El corte del 19 de diciembre de 2026 a las 09:39 recoge novedades en 13 provincias. En Manabí incluye la interrupción del tramo Canoa–San Vicente a la altura de Briceño.</p>
        <div className="public-guide__links">
          <a href={nationalReport} target="_blank" rel="noreferrer">Leer el reporte completo por provincia · Metro Ecuador</a>
          <Link to="/mapa?provincia=Manab%C3%AD&incidente=canoa-san-vicente-briceno-cierre-2026-12-19">Ver la referencia de Canoa en el mapa</Link>
        </div>
      </section>
      <section aria-labelledby="manta-roads">
        <h2 id="manta-roads">Nueve avisos viales de Manta</h2>
        <p>El afiche compartido carece de un corte verificable. Las fuentes públicas enlazadas documentan afectaciones del 18 de diciembre de 2026. Consulta el estado actual antes de viajar y respeta los cierres señalizados.</p>
        <ul className="public-guide__grid">
          {roads.map((road) => (
            <li key={road.name} className="public-guide__card">
              <h3>{road.name}</h3>
              <strong>{road.status}</strong>
              <p>{road.detail}</p>
              <div className="public-guide__links">
                {road.source ? <a href={road.source} target="_blank" rel="noreferrer">{road.confidence}</a> : <span className="public-guide__note">Aviso sin corroboración independiente</span>}
                {road.incident && <Link to={`/mapa?provincia=Manab%C3%AD&incidente=${road.incident}`}>Ver en el mapa</Link>}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
