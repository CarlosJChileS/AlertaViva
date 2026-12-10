import { useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import type { Session } from '@supabase/supabase-js'
import { getProfile, getSession, isDemoSession, onAuthChange } from '@/lib/alertaviva'
import { AppShell } from '@/components/layout/AppShell'
import { HomePage } from '@/pages/HomePage'
import { MapPage } from '@/pages/MapPage'
import { ReportPage } from '@/pages/ReportPage'
import { HelpPage } from '@/pages/HelpPage'
import { ProfilePage } from '@/pages/ProfilePage'
import { ModerationPage } from '@/pages/ModerationPage'
import { registerAlertaVivaSW } from '@/pwa/register'
import '@/styles/app.css'

export default function App() {
  const [online, setOnline] = useState(navigator.onLine)
  const [canModerate, setCanModerate] = useState(false)
  const [demoSession, setDemoSession] = useState(false)

  useEffect(() => {
    registerAlertaVivaSW()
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
    let sequence = 0

    async function updateSession(session: Session | null) {
      if (cancelled) return
      const request = ++sequence
      if (!session?.user) {
        setCanModerate(false)
        setDemoSession(false)
        return
      }
      const [profile, demo] = await Promise.allSettled([getProfile(session.user.id), isDemoSession()])
      if (cancelled || request !== sequence) return
      setCanModerate(profile.status === 'fulfilled' && (profile.value?.role === 'moderator' || profile.value?.role === 'admin'))
      setDemoSession(demo.status === 'fulfilled' && demo.value)
    }

    void getSession().then(updateSession).catch(() => {})
    const unsubscribe = onAuthChange((session) => {
      void updateSession(session)
    })

    return () => {
      cancelled = true
      unsubscribe()
    }
  }, [])

  return (
    <Routes>
      <Route element={<AppShell online={online} canModerate={canModerate} demoSession={demoSession} />}>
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
