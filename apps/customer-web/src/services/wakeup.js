let wakeupPromise = null

export function wakeupBackend() {
  if (wakeupPromise) return wakeupPromise
  wakeupPromise = fetch('/api/health', {
    method: 'GET',
    signal: AbortSignal.timeout(15_000),
  })
    .then((r) => r.ok)
    .catch(() => false)
  return wakeupPromise
}
