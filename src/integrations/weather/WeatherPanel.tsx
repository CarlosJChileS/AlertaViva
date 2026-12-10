type WeatherPanelProps = {
  latitude?: number
  longitude?: number
  className?: string
}

/**
 * Placeholder de clima. Sustituir por integración Open-Meteo real.
 * Se importa desde las páginas como `@/integrations/weather/WeatherPanel`.
 */
export function WeatherPanel({
  latitude = -0.1807,
  longitude = -78.4678,
  className = '',
}: WeatherPanelProps) {
  return (
    <section
      className={`panel ${className}`.trim()}
      aria-labelledby="weather-panel-title"
    >
      <h2 id="weather-panel-title" className="panel__title">
        Condiciones locales
      </h2>
      <p className="panel__body">
        El panel meteorológico estará disponible pronto (Open-Meteo). Coordenadas de
        referencia: {latitude.toFixed(2)}, {longitude.toFixed(2)}.
      </p>
    </section>
  )
}

export default WeatherPanel
