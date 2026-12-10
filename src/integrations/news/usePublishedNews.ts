import { useEffect, useState } from 'react'
import { listPublishedNews } from '@/lib/newsReview'
import type { ManabiNewsItem } from './manabi'

export function usePublishedNews() {
  const [items, setItems] = useState<ManabiNewsItem[]>([])
  useEffect(() => {
    let active = true
    let revision = 0
    const refresh = () => {
      const request = ++revision
      void listPublishedNews().then(rows => {
        if (active && request === revision) setItems(rows)
      }).catch(() => {
        // The curated catalog remains available during connectivity errors.
      })
    }
    refresh()
    window.addEventListener('focus', refresh)
    return () => {
      active = false
      window.removeEventListener('focus', refresh)
    }
  }, [])
  return items
}
