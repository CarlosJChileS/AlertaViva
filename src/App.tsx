import { useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import type { Session } from '@supabase/supabase-js'
import { getProfile, getSession, onAuthChange } from '@/lib/alertaviva'
import { AppShell } from '@/components/layout/AppShell'
import { HomePage } from '@/pages/HomePage'
import { MapPage } from '@/pages/MapPage'
import { ReportPage } from '@/pages/ReportPage'
import { HelpPage } from '@/pages/HelpPage'
import { ProfilePage } from '@/pages/ProfilePage'
import { ModerationPage } from '@/pages/ModerationPage'
import '@/styles/app.css'

function registerPwa() {
  void import('virtual:pwa-register')
    .then(({ registerSW }) => {
      registerSW({ immediate: true })
    })
    .catch(() => {
      /* PWA opcional en entornos sin plugin */
    })
}

export default function App() {
  const [online, setOnline] = useState(navigator.onLine)
  const [userLabel, setUserLabel] = useState<string | null>(null)

  useEffect(() => {
    registerPwa()
  }, [])

  useEffect(() => {
    const syncOnline = () => setOnline(navigator.onLine)
    window.addEventListener('online', syncOnline)
    window.addEventListener('offline', syncOnline)
    return () => {
      window.removeEventListener('online', syncOnline)
      window.removeEventListener('offline', syncOnline)
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    async function labelFromSession(session: Session | null) {
      if (!session?.user) {
        if (!cancelled) setUserLabel(null)
        return
      }
      try {
        const profile = await getProfile(session.user.id)
        if (cancelled) return
        setUserLabel(profile?.display_name || session.user.email || 'Sesión activa')
      } catch {
        if (!cancelled) setUserLabel(session.user.email || 'Sesión activa')
      }
    }

    void getSession().then(labelFromSession)
    const unsubscribe = onAuthChange((session) => {
      void labelFromSession(session)
    })

    return () => {
      cancelled = true
      unsubscribe()
    }
  }, [])

  return (
    <Routes>
      <Route element={<AppShell online={online} userLabel={userLabel} />}>
        <Route index element={<HomePage />} />
        <Route path="mapa" element={<MapPage />} />
        <Route path="reportar" element={<ReportPage />} />
        <Route path="ayuda" element={<HelpPage />} />
        <Route path="perfil" element={<ProfilePage />} />
        <Route path="gestion" element={<ModerationPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
