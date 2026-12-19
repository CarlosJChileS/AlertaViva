import { useEffect, useId } from 'react'
import { supabase } from '@/lib/alertaviva'
import { listPublishedNews } from '@/lib/newsReview'
import { usePublicSnapshot } from '../usePublicSnapshot'
import type { ManabiNewsItem } from './manabi'

const empty: ManabiNewsItem[] = []

export function usePublishedNews() {
  const { snapshot, retry } = usePublicSnapshot('published-news', listPublishedNews)
  const listenerId = useId()

  useEffect(() => {
    if (!supabase) return
    const client = supabase
    let connected = false
    const channel = client.channel(`published-news-${listenerId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'published_news' }, retry)
      .subscribe(status => {
        if (status === 'SUBSCRIBED') {
          if (connected) retry()
          connected = true
        }
      })
    return () => { void client.removeChannel(channel) }
  }, [listenerId, retry])

  return snapshot?.data ?? empty
}
