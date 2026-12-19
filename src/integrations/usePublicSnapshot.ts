import { useCallback, useEffect, useState } from 'react'
import { subscribeToRefresh } from './refresh'

type Snapshot<T> = { data: T; checkedAt: number }

const sourceTime = new Intl.DateTimeFormat('es-EC', {
  day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'America/Guayaquil',
})
export const formatSourceTime = (time: number) => sourceTime.format(time)

export function usePublicSnapshot<T>(
  key: string,
  load: (signal: AbortSignal) => Promise<T>,
  intervalMs?: number,
) {
  const storageKey = `alertaviva-public-v1-${key}`
  const [stored, setStored] = useState<{ key: string; value: Snapshot<T> | null } | null>(null)
  const snapshot = stored?.key === storageKey ? stored.value : null
  const [status, setStatus] = useState<'loading' | 'ready' | 'offline' | 'error'>('loading')
  const [request, setRequest] = useState(0)
  const retry = useCallback(() => setRequest(value => value + 1), [])

  useEffect(() => {
    let controller: AbortController | undefined
    try {
      const cached = JSON.parse(localStorage.getItem(storageKey) ?? 'null') as Snapshot<T> | null
      setStored({ key: storageKey, value: cached && Number.isFinite(cached.checkedAt) && 'data' in cached ? cached : null })
    } catch {
      setStored({ key: storageKey, value: null })
    }

    function offline() {
      controller?.abort()
      setStatus('offline')
    }

    function refresh() {
      if (!navigator.onLine) {
        offline()
        return
      }
      controller?.abort()
      const current = new AbortController()
      controller = current
      setStatus('loading')
      void load(current.signal).then(data => {
        if (current.signal.aborted) return
        const next = { data, checkedAt: Date.now() }
        setStored({ key: storageKey, value: next })
        setStatus('ready')
        try {
          localStorage.setItem(storageKey, JSON.stringify(next))
        } catch {
          // The source can still be displayed if storage is unavailable.
        }
      }).catch(() => {
        if (!current.signal.aborted) setStatus(navigator.onLine ? 'error' : 'offline')
      })
    }

    refresh()
    const unsubscribe = subscribeToRefresh(refresh, intervalMs)
    window.addEventListener('offline', offline)
    return () => {
      controller?.abort()
      unsubscribe()
      window.removeEventListener('offline', offline)
    }
  }, [storageKey, load, intervalMs, request])

  return { snapshot, status, retry }
}
