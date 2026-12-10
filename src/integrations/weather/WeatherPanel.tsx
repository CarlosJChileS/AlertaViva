import { useEffect, useState } from 'react'
import { CloudRain } from 'lucide-react'
import { fetchForecast, type Forecast } from './forecast'

type WeatherLocation = { latitude: number; longitude: number; label: string; timeZone: string }
type WeatherPanelProps = {
  location?: WeatherLocation
  className?: string
}

const quito: WeatherLocation = {
  latitude: -0.1807,
  longitude: -78.4678,
  label: 'Quito, Ecuador',
  timeZone: 'America/Guayaquil',
}
const metric = (value: number, unit: string) => Number.isFinite(value) ? `${value}${unit}` : 'Sin dato'

export function WeatherPanel({
  location = quito,
  className = '',
}: WeatherPanelProps) {
  const { latitude, longitude, label, timeZone } = location
  const dayLabel = new Intl.DateTimeFormat('es-EC', { weekday: 'short', timeZone: 'UTC' })
  const [forecast, setForecast] = useState<Forecast | null>(null)
  const [error, setError] = useState(false)
  const [request, setRequest] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setForecast(null)
    setError(false)
    void fetchForecast(latitude, longitude, timeZone, controller.signal)
      .then(data => {
        if (!controller.signal.aborted) setForecast(data)
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true)
      })
    return () => controller.abort()
  }, [latitude, longitude, timeZone, request])

  return (
    <section className={`panel ${className}`.trim()} aria-label="Pronóstico meteorológico">
      <h2 className="panel__title"><CloudRain aria-hidden="true" size={18} /> Pronóstico de 7 días</h2>
      <p className="field__hint">{label}</p>
      {error ? (
        <div className="stack">
          <p role="status">Open-Meteo no está disponible en este momento.</p>
          <button className="button button--secondary" type="button" onClick={() => setRequest(n => n + 1)}>
            Reintentar
          </button>
        </div>
      ) : null}
      {!forecast && !error ? <p role="status">Consultando Open-Meteo…</p> : null}
      {forecast ? (
        <div className="stack">
          <p className="panel__body">
            <strong>{metric(forecast.current.temperature_2m, ' °C')}</strong> · Lluvia actual {metric(forecast.current.precipitation, ' mm')}
          </p>
          <ul style={{ padding: 0, margin: 0, listStyle: 'none', display: 'grid', gap: '.45rem' }}>
            {forecast.days.map(day => (
              <li className="button-row" key={day.date}>
                <strong style={{ minWidth: '3rem' }}>{dayLabel.format(new Date(`${day.date}T12:00:00Z`))}</strong>
                <span>{metric(day.low, '°')} / {metric(day.high, '°')}</span>
                <span title="Probabilidad de precipitación">Lluvia {metric(day.chance, '%')}</span>
                <span title="Precipitación acumulada">{metric(day.precipitation, ' mm')}</span>
              </li>
            ))}
          </ul>
          <p className="field__hint">
            Dato en hora local: <time dateTime={forecast.current.time}>{forecast.current.time.replace('T', ' ')}</time>. Los pronósticos están sujetos a incertidumbre.
          </p>
        </div>
      ) : null}
      <p className="field__hint">
        Fuente: <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a>
      </p>
    </section>
  )
}

export default WeatherPanel
