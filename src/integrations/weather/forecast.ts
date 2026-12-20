import { requestWithTimeout } from '../request'

export type Forecast = {
  current: { time: string; interval?: number; temperature_2m: number; precipitation: number }
  days: Array<{
    date: string
    low: number
    high: number
    precipitation: number
    chance: number
  }>
}

type ForecastResponse = {
  current: Forecast['current']
  daily: {
    time: string[]
    temperature_2m_min: number[]
    temperature_2m_max: number[]
    precipitation_sum: number[]
    precipitation_probability_max: number[]
  }
}

export async function fetchForecast(latitude: number, longitude: number, timeZone: string, signal: AbortSignal): Promise<Forecast> {
  const url = new URL('https://api.open-meteo.com/v1/forecast')
  url.search = new URLSearchParams({
    latitude: latitude.toFixed(2),
    longitude: longitude.toFixed(2),
    current: 'temperature_2m,precipitation',
    daily: 'temperature_2m_min,temperature_2m_max,precipitation_sum,precipitation_probability_max',
    timezone: timeZone,
    forecast_days: '7',
  }).toString()

  for (let attempt = 0; ; attempt++) {
    try {
      const { current, daily } = await requestWithTimeout(url, signal, 6500, async response => {
        if (!response.ok) throw new Error('Open-Meteo no está disponible.')
        return await response.json() as ForecastResponse
      })
      if (typeof current?.time !== 'string' || !Number.isFinite(current.temperature_2m) ||
        !Array.isArray(daily?.time) || !daily.time.length ||
        !daily.time.every(date => typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) ||
        ![daily.temperature_2m_min, daily.temperature_2m_max, daily.precipitation_sum, daily.precipitation_probability_max]
          .every(values => Array.isArray(values) && values.length === daily.time.length)) {
        throw new Error('Open-Meteo devolvió datos incompletos.')
      }
      return {
        current,
        days: daily.time.map((date, i) => ({
          date,
          low: daily.temperature_2m_min[i],
          high: daily.temperature_2m_max[i],
          precipitation: daily.precipitation_sum[i],
          chance: daily.precipitation_probability_max[i],
        })),
      }
    } catch (error) {
      if (signal.aborted || attempt > 0) throw error
    }
  }
}
