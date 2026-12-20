import { useCallback, useState } from 'react'
import { CloudRain, MapPin } from 'lucide-react'
import { SourceStatus } from '@/components/ui/SourceStatus'
import { provinces } from '../ecuador'
import { usePublicSnapshot } from '../usePublicSnapshot'
import { fetchForecast } from './forecast'

const number = new Intl.NumberFormat('es-EC', { maximumFractionDigits: 1 })
const weekday = new Intl.DateTimeFormat('es-EC', { weekday: 'short', timeZone: 'UTC' })
const shortDate = new Intl.DateTimeFormat('es-EC', { day: 'numeric', month: 'short', timeZone: 'UTC' })
const validChance = (value: number) => Number.isFinite(value) && value >= 0 && value <= 100
const metric = (value: number, unit: string) => Number.isFinite(value) ? `${number.format(value)}${unit}` : 'Sin dato'

export function WeatherPanel() {
  const [provinceName, setProvinceName] = useState('Manabí')
  const province = provinces.find(({ name }) => name === provinceName)!
  const timeZone = province.name === 'Galápagos' ? 'Pacific/Galapagos' : 'America/Guayaquil'
  const load = useCallback(
    (signal: AbortSignal) => fetchForecast(province.latitude, province.longitude, timeZone, signal),
    [province, timeZone],
  )
  const { snapshot, status, retry } = usePublicSnapshot(`weather-${province.name}`, load)
  const forecast = snapshot?.data

  return (
    <section className="panel weather-board" aria-label="Pronóstico meteorológico">
      <h2 className="panel__title"><CloudRain aria-hidden="true" size={22} /> Pronóstico de 7 días</h2>
      <label className="field">
        <span className="field__label">Provincia del pronóstico</span>
        <select className="select" value={provinceName} onChange={event => setProvinceName(event.target.value)}>
          {provinces.map(({ name }) => <option key={name}>{name}</option>)}
        </select>
      </label>
      <p className="weather-board__city"><MapPin size={15} aria-hidden="true" /> {province.city} · punto de referencia</p>
      {forecast && (
        <>
          <div className="weather-board__current">
            <strong>{metric(forecast.current.temperature_2m, ' °C')}</strong>
            <span>Precipitación estimada reciente: {metric(forecast.current.precipitation, ' mm')}{forecast.current.interval ? ` en ${forecast.current.interval / 60} min` : ''}</span>
          </div>
          <div className="weather-board__columns" aria-hidden="true">
            <span>Día</span><span>Mín. / máx.</span><span>Prob. máx.</span><span>Total diario</span>
          </div>
          <ul className="weather-board__days" aria-label="Probabilidad y acumulado diario de lluvia">
            {forecast.days.map(day => (
              <li key={day.date}>
                <time className="weather-board__day" dateTime={day.date}><strong>{weekday.format(new Date(day.date))}</strong><span>{shortDate.format(new Date(day.date))}</span></time>
                <span aria-label={`Temperatura mínima ${metric(day.low, '°')} y máxima ${metric(day.high, '°')}`}>{metric(day.low, '°')} / {metric(day.high, '°')}</span>
                <span className="weather-board__chance">
                  <strong aria-label={`Probabilidad máxima de lluvia: ${validChance(day.chance) ? metric(day.chance, '%') : 'Sin dato'}`}>
                    {validChance(day.chance) ? metric(day.chance, '%') : 'Sin dato'}
                  </strong>
                  {validChance(day.chance) && <span className="weather-board__bar" aria-hidden="true">
                    <span style={{ width: `${day.chance}%` }} />
                  </span>}
                </span>
                <span aria-label={`Precipitación acumulada prevista: ${metric(day.precipitation, ' mm')}`}>{metric(day.precipitation, ' mm')}</span>
              </li>
            ))}
          </ul>
          <details className="field__hint">
            <summary>¿Cómo se calcula?</summary>
            <p>El porcentaje y la barra muestran la mayor probabilidad horaria del día, en una escala de 0 a 100 %. El total en mm suma la precipitación prevista durante el día en el punto de referencia.</p>
          </details>
          <p className="field__hint">Hora del dato <time dateTime={forecast.current.time}>{forecast.current.time.replace('T', ' ')}</time>.</p>
        </>
      )}
      <SourceStatus status={status} checkedAt={snapshot?.checkedAt} retry={retry} />
      <a className="field__hint" href="https://open-meteo.com/en/docs#daily_parameter_definition" target="_blank" rel="noreferrer">Fuente Open-Meteo</a>
    </section>
  )
}
