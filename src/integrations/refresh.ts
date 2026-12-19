export const hourlyRefreshMs = 60 * 60 * 1000

export function subscribeToRefresh(refresh: () => void, intervalMs = hourlyRefreshMs) {
  let lastAttempt = Date.now()
  const refreshIfDue = () => {
    if (document.hidden || !navigator.onLine || Date.now() - lastAttempt < intervalMs) return
    lastAttempt = Date.now()
    refresh()
  }
  const reconnect = () => {
    lastAttempt = 0
    refreshIfDue()
  }
  const timer = window.setInterval(refreshIfDue, intervalMs)
  document.addEventListener('visibilitychange', refreshIfDue)
  window.addEventListener('focus', refreshIfDue)
  window.addEventListener('online', reconnect)
  return () => {
    window.clearInterval(timer)
    document.removeEventListener('visibilitychange', refreshIfDue)
    window.removeEventListener('focus', refreshIfDue)
    window.removeEventListener('online', reconnect)
  }
}
