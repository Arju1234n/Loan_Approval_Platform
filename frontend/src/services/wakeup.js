import { resolveCustomerApiBase } from './api'

let wakeupPromise = null

export function wakeupBackend() {
  if (wakeupPromise) return wakeupPromise
  const base = resolveCustomerApiBase()
  wakeupPromise = fetch(`${base}/api/v1/system/health`, {
    method: 'GET',
    signal: AbortSignal.timeout(15_000),
  })
    .then((r) => r.ok)
    .catch(() => false)
  return wakeupPromise
}
