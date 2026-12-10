export async function requestWithTimeout<T>(
  url: URL | string,
  signal: AbortSignal,
  timeoutMs: number,
  read: (response: Response) => Promise<T>,
): Promise<T> {
  const controller = new AbortController()
  const abort = () => controller.abort(signal.reason)
  if (signal.aborted) abort()
  else signal.addEventListener('abort', abort, { once: true })
  const timeout = globalThis.setTimeout(() => controller.abort(), timeoutMs)
  try {
    return await read(await fetch(url, { signal: controller.signal }))
  } finally {
    globalThis.clearTimeout(timeout)
    signal.removeEventListener('abort', abort)
  }
}
