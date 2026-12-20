import { lazy, useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import type { Session } from '@supabase/supabase-js'
import { getProfile, getSession, isDemoSession, onAuthChange } from '@/lib/alertaviva'
import { AppShell } from '@/components/layout/AppShell'
import { registerAlertaVivaSW } from '@/pwa/register'
import { FollowUpProvider } from '@/integrations/news/FollowUpProvider'
import '@/styles/app.css'

const HomePage = lazy(() => import('@/pages/HomePage').then((module) => ({ default: module.HomePage })))
const MapPage = lazy(() => import('@/pages/MapPage').then((module) => ({ default: module.MapPage })))
const NewsPage = lazy(() => import('@/pages/NewsPage').then((module) => ({ default: module.NewsPage })))
const RoadStatusPage = lazy(() => import('@/pages/RoadStatusPage').then((module) => ({ default: module.RoadStatusPage })))
const PreventionPage = lazy(() => import('@/pages/PreventionPage').then((module) => ({ default: module.PreventionPage })))
const RiskReportsPage = lazy(() => import('@/pages/RiskReportsPage').then((module) => ({ default: module.RiskReportsPage })))
const OfficialSourcesPage = lazy(() => import('@/pages/OfficialSourcesPage').then((module) => ({ default: module.OfficialSourcesPage })))
const ReportPage = lazy(() => import('@/pages/ReportPage').then((module) => ({ default: module.ReportPage })))
const HelpPage = lazy(() => import('@/pages/HelpPage').then((module) => ({ default: module.HelpPage })))
const VolunteerPage = lazy(() => import('@/pages/VolunteerPage').then((module) => ({ default: module.VolunteerPage })))
const ProfilePage = lazy(() => import('@/pages/ProfilePage').then((module) => ({ default: module.ProfilePage })))
const ModerationPage = lazy(() => import('@/pages/ModerationPage').then((module) => ({ default: module.ModerationPage })))

export default function App() {
  const [online, setOnline] = useState(navigator.onLine)
  const [sessionIdentity, setSessionIdentity] = useState('visitor')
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
    let activeUserId: string | null = null

    async function updateSession(session: Session | null) {
      if (cancelled) return
      const request = ++sequence
      const userId = session?.user.id ?? null
      if (userId !== activeUserId) {
        activeUserId = userId
        setSessionIdentity(userId ?? 'visitor')
        setCanModerate(false)
        setDemoSession(false)
      }
      if (!userId) return
      const [profile, demo] = await Promise.allSettled([getProfile(userId), isDemoSession()])
      if (cancelled || request !== sequence) return
      setCanModerate(profile.status === 'fulfilled' && (profile.value?.role === 'moderator' || profile.value?.role === 'admin'))
      setDemoSession(demo.status === 'fulfilled' && demo.value)
    }

    void getSession().then((session) => {
      if (sequence === 0) return updateSession(session)
    }).catch(() => {})
    const unsubscribe = onAuthChange((session) => {
      void updateSession(session)
    })

    return () => {
      cancelled = true
      unsubscribe()
    }
  }, [])

  return (
    <FollowUpProvider><Routes>
      <Route element={<AppShell online={online} canModerate={canModerate} demoSession={demoSession} />}>
        <Route index element={<HomePage key={sessionIdentity} />} />
        <Route path="mapa" element={<MapPage key={sessionIdentity} />} />
        <Route path="noticias" element={<NewsPage />} />
        <Route path="vias" element={<RoadStatusPage />} />
        <Route path="prevencion" element={<PreventionPage />} />
        <Route path="informes" element={<RiskReportsPage />} />
        <Route path="fuentes-oficiales" element={<OfficialSourcesPage />} />
        <Route path="reportar" element={<ReportPage key={sessionIdentity} />} />
        <Route path="ayuda" element={<HelpPage key={sessionIdentity} />} />
        <Route path="voluntariado" element={<VolunteerPage key={sessionIdentity} signedIn={sessionIdentity !== 'visitor'} />} />
        <Route path="perfil" element={<ProfilePage />} />
        <Route path="gestion" element={<ModerationPage key={sessionIdentity} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes></FollowUpProvider>
  )
}
