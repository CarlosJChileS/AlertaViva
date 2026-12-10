export type Forecast = {
  current: { time: string; temperature_2m: number; precipitation: number }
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

export async function fetchForecast(latitude: number, longitude: number, signal: AbortSignal): Promise<Forecast> {
  const url = new URL('https://api.open-meteo.com/v1/forecast')
  url.search = new URLSearchParams({
    latitude: latitude.toFixed(2),
    longitude: longitude.toFixed(2),
    current: 'temperature_2m,precipitation',
    daily: 'temperature_2m_min,temperature_2m_max,precipitation_sum,precipitation_probability_max',
    timezone: 'America/Guayaquil',
    forecast_days: '7',
  }).toString()

  for (let attempt = 0; ; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.any([signal, AbortSignal.timeout(6500)]) })
      if (!response.ok) throw new Error('Open-Meteo no está disponible.')
      const { current, daily } = await response.json() as ForecastResponse
      if (!Array.isArray(daily?.time) || !Number.isFinite(current?.temperature_2m)) {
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
