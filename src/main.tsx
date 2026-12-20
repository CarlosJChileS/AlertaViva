import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, useLocation } from 'react-router-dom'
import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/react'
import App from './App'

function stripLocationDetails<T extends { url: string }>(event: T): T {
  const url = new URL(event.url, window.location.origin)
  return { ...event, url: `${url.origin}${url.pathname}` }
}

function ProductionMetrics() {
  const { pathname } = useLocation()
  return (
    <>
      <Analytics beforeSend={stripLocationDetails} />
      <SpeedInsights route={pathname} beforeSend={stripLocationDetails} />
    </>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
      {import.meta.env.PROD && window.location.hostname === 'alertaviva.vercel.app' && <ProductionMetrics />}
    </BrowserRouter>
  </StrictMode>,
)
