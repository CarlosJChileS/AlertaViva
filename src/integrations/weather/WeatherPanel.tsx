import { useCallback, useState } from 'react'
import { CloudRain, MapPin } from 'lucide-react'
import { SourceStatus } from '@/components/ui/SourceStatus'
import { provinces } from '../ecuador'
import { usePublicSnapshot } from '../usePublicSnapshot'
import { fetchForecast } from './forecast'

const number = new Intl.NumberFormat('es-EC', { maximumFractionDigits: 1 })
const weekday = new Intl.DateTimeFormat('es-EC', { weekday: 'short', timeZone: 'UTC' })
const shortDate = new Intl.DateTimeFormat('es-EC', { day: 'numeric', month: 'short', timeZone: 'UTC' })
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
  const maxRain = Math.max(1, ...(forecast?.days.map(day => Number.isFinite(day.precipitation) ? day.precipitation : 0) ?? []))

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
            <span>Lluvia actual {metric(forecast.current.precipitation, ' mm')}</span>
          </div>
          <p className="field__hint weather-board__legend">% de probabilidad máxima de lluvia · mm previstos</p>
          <ul className="weather-board__days" aria-label="Probabilidad y acumulado diario de lluvia">
            {forecast.days.map(day => (
              <li key={day.date}>
                <time className="weather-board__day" dateTime={day.date}><strong>{weekday.format(new Date(day.date))}</strong><span>{shortDate.format(new Date(day.date))}</span></time>
                <span>{metric(day.low, '°')} / {metric(day.high, '°')}</span>
                <strong className="weather-board__chance" aria-label={`Probabilidad de lluvia: ${metric(day.chance, '%')}`}>{metric(day.chance, '%')}</strong>
                <span className="weather-board__bar" aria-hidden="true">
                  <span style={{ width: `${Math.max(0, (Number.isFinite(day.precipitation) ? day.precipitation : 0) / maxRain * 100)}%` }} />
                </span>
                <span>{metric(day.precipitation, ' mm')}</span>
              </li>
            ))}
          </ul>
          <p className="field__hint">Hora del dato <time dateTime={forecast.current.time}>{forecast.current.time.replace('T', ' ')}</time>.</p>
        </>
      )}
      <SourceStatus status={status} checkedAt={snapshot?.checkedAt} retry={retry} />
      <a className="field__hint" href="https://open-meteo.com/" target="_blank" rel="noreferrer">Fuente Open-Meteo</a>
    </section>
  )
}
