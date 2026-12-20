import { createContext, useContext, type ReactNode } from 'react'
import { supabase } from '@/lib/alertaviva'
import { usePublicSnapshot } from '../usePublicSnapshot'
import { getNewsFollowUp, type FollowUp } from './followUp'

type FollowUpRow = {
  news_id: string
  observed_on: string
  status: FollowUp['status']
  action: string
  pending: string
  source_label: string
  source_url: string
}

async function loadFollowUps(signal: AbortSignal) {
  const updates: Record<string, FollowUp> = Object.create(null)
  if (!supabase) return updates
  const pageSize = 500
  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await supabase.from('incident_follow_ups')
      .select('news_id,observed_on,status,action,pending,source_label,source_url')
      .order('news_id').order('observed_on', { ascending: false })
      .range(offset, offset + pageSize - 1).abortSignal(signal).returns<FollowUpRow[]>()
    if (error) throw new Error('Error al cargar el seguimiento de noticias.')
    for (const row of data) {
      updates[row.news_id] ??= {
        status: row.status, date: row.observed_on, action: row.action, pending: row.pending,
        source: { label: row.source_label, url: row.source_url },
      }
    }
    if (data.length < pageSize) return updates
  }
}

const FollowUpContext = createContext<{ lookup: typeof getNewsFollowUp; refresh?: () => void }>({ lookup: getNewsFollowUp })

export function useNewsFollowUps() {
  return useContext(FollowUpContext)
}

export function FollowUpProvider({ children }: { children: ReactNode }) {
  const { snapshot, retry } = usePublicSnapshot('incident-follow-ups', loadFollowUps)
  function lookup(id: string) {
    const baseline = getNewsFollowUp(id)
    const data = snapshot?.data
    const latest = data && Object.hasOwn(data, id) ? data[id] : undefined
    return latest && (!baseline || latest.date >= baseline.date) ? latest : baseline
  }
  return <FollowUpContext.Provider value={{ lookup, refresh: retry }}>{children}</FollowUpContext.Provider>
}
