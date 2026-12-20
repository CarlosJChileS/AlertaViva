import { Link } from 'react-router-dom'
import './public-guides.css'

const hazards = [
  { name: 'Inundaciones y desbordamientos', advice: 'Mantén libres cunetas y desagües cuando sea seguro. Si sube el nivel del agua, sigue las indicaciones de evacuación y evita cruzar calles inundadas.', url: 'https://alertasecuador.gob.ec/lluvia' },
  { name: 'Deslizamientos', advice: 'Acuerda de antemano cómo evacuar si vives junto a un talud o en una ladera. Sigue los avisos de las autoridades durante las lluvias.', url: 'https://alertasecuador.gob.ec/lluvia' },
  { name: 'Sismos', advice: 'Durante el movimiento, aléjate de ventanas, agáchate, cúbrete y sujétate. Acuerda con tu familia por dónde evacuar y dónde reunirse.', url: 'https://www.gestionderiesgos.gob.ec/recomendaciones-en-caso-de-sismos/' },
  { name: 'Actividad volcánica y ceniza', advice: 'Identifica las rutas de evacuación indicadas por tu municipio y consulta los avisos de Gestión de Riesgos sobre el volcán de tu zona.', url: 'https://www.gestionderiesgos.gob.ec/erupciones-volcanicas/' },
  { name: 'Tsunamis', advice: 'Si estás en la costa, ubica con anticipación una zona alta y alejada de la playa y aprende la ruta señalizada para llegar.', url: 'https://www.gestionderiesgos.gob.ec/tsunami/' },
  { name: 'Incendios forestales', advice: 'Respeta las restricciones al uso del fuego y avisa al ECU 911 si ves un incendio.', url: 'https://alertasecuador.gob.ec/epoca_seca' },
  { name: 'Tormentas y sequía', advice: 'Revisa las alertas vigentes y las recomendaciones de temporada antes de viajar o de organizar actividades al aire libre.', url: 'https://alertasecuador.gob.ec/' },
]

export function PreventionPage() {
  return (
    <div className="public-guide">
      <header className="public-guide__hero">
        <h1>Prevención y emergencias en Ecuador</h1>
        <p>Acuerda un punto de encuentro con tu familia, recorre su ruta de evacuación y prepara una mochila de emergencia.</p>
        <div className="public-guide__links">
          <a className="button button--primary" href="tel:911">Emergencias · llamar al 911</a>
          <Link className="button button--secondary" to="/ayuda">Encontrar ayuda</Link>
          <Link className="button button--secondary" to="/vias">Consultar vías</Link>
          <Link className="button button--secondary" to="/informes">Informes oficiales</Link>
        </div>
      </header>
      <section aria-labelledby="prepare-heading">
        <h2 id="prepare-heading">Cómo prepararte según el riesgo</h2>
        <ul className="public-guide__grid">
          {hazards.map((hazard) => (
            <li className="public-guide__card" key={hazard.name}>
              <h3>{hazard.name}</h3>
              <p>{hazard.advice}</p>
              <a href={hazard.url} target="_blank" rel="noreferrer">Consultar guía oficial</a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
